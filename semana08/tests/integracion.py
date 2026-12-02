"""Ejecutar explícitamente contra la base S08 preparada; solo añade fixtures."""
import unittest
from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
from uuid import uuid4
from datetime import datetime, timezone
from pymongo.errors import DuplicateKeyError, OperationFailure
from ue_s08.conexion import abrir
from ue_s08.dominio import Solicitud, ReglaNegocio, FalloDidactico
from ue_s08.repositorio import Repositorio
from ue_s08.servicio import Servicio


class Integracion(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.cliente, cls.b = abrir()
        if not cls.b.iniciativas.find_one({"_id": "INI-001"}):
            cls.cliente.close()
            raise RuntimeError("Ejecute preparar.py en una base nueva autorizada")
        cls.servicio = Servicio(cls.cliente, Repositorio(cls.b))

    @classmethod
    def tearDownClass(cls): cls.cliente.close()

    def setUp(self):
        self.cupo = "T-" + uuid4().hex
        self.op = "OP-" + uuid4().hex
        self.b.cupos.insert_one({"_id": self.cupo, "estado": "disponible",
            "fecha_programada": datetime(2026, 12, 1, 14, tzinfo=timezone.utc),
            "temas": ["flujo_de_caja"]})

    def solicitud(self, op=None, iniciativa="INI-001"):
        return Solicitud(op or self.op, "reservar", self.cupo, iniciativa)

    def test_01_reservar_y_repetir(self):
        s = self.solicitud()
        r = self.servicio.ejecutar(s)
        otra = self.servicio.ejecutar(s)
        self.assertEqual(r["asesoria_id"], otra["asesoria_id"])
        self.assertTrue(otra["repetida"])
        self.assertEqual(self.b.asesorias.count_documents({"cupo_id": self.cupo}), 1)

    def test_02_dos_solicitudes_al_mismo_cupo(self):
        for ronda in range(5):
            if ronda: self.setUp()  # Fixtures nuevos; nunca se limpia la base.
            barrera = Barrier(2)
            def invocar(n):
                s = self.solicitud(self.op + str(n), "INI-00" + str(n + 1))
                barrera.wait(timeout=5)
                try: return ("ok", self.servicio.ejecutar(s))
                except ReglaNegocio: return ("rechazo", None)
            with ThreadPoolExecutor(max_workers=2) as pool:
                futuros = [pool.submit(invocar, i) for i in range(2)]
                salidas = [f.result(timeout=25) for f in futuros]
            self.assertEqual(sorted(x[0] for x in salidas), ["ok", "rechazo"])
            self.assertEqual(self.b.asesorias.count_documents(
                {"cupo_id": self.cupo, "estado": "programada"}), 1)
            ganador = next(x[1] for x in salidas if x[0] == "ok")
            self.assertEqual(self.b.cupos.find_one({"_id": self.cupo})["asesoria_id"],
                             ganador["asesoria_id"])

    def test_03_misma_clave_en_dos_hilos(self):
        s = self.solicitud(); barrera = Barrier(2)
        def invocar():
            barrera.wait(timeout=5)
            return self.servicio.ejecutar(s)
        with ThreadPoolExecutor(max_workers=2) as pool:
            futuros = [pool.submit(invocar) for i in range(2)]
            r = [f.result(timeout=25) for f in futuros]
        self.assertEqual(r[0]["asesoria_id"], r[1]["asesoria_id"])
        self.assertEqual(self.b.operaciones.count_documents({"_id": self.op}), 1)

    def test_04_clave_con_otra_carga(self):
        self.servicio.ejecutar(self.solicitud())
        with self.assertRaises(ReglaNegocio):
            self.servicio.ejecutar(self.solicitud(iniciativa="INI-002"))

    def test_05_fallo_rollback_reserva(self):
        with self.assertRaises(FalloDidactico):
            self.servicio.ejecutar(self.solicitud(), fallo=True)
        self.assertEqual(self.b.cupos.find_one({"_id": self.cupo})["estado"], "disponible")
        self.assertEqual(self.b.asesorias.count_documents({"cupo_id": self.cupo}), 0)
        self.assertIsNone(self.b.operaciones.find_one({"_id": self.op}))

    def test_06_cancelar_repetir_y_nueva_reserva(self):
        r = self.servicio.ejecutar(self.solicitud())
        s = Solicitud(self.op + "C", "cancelar", self.cupo, "INI-001", r["asesoria_id"])
        self.servicio.ejecutar(s)
        self.assertTrue(self.servicio.ejecutar(s)["repetida"])
        nuevo = self.servicio.ejecutar(self.solicitud(self.op + "N"))
        self.assertNotEqual(nuevo["asesoria_id"], r["asesoria_id"])
        with self.assertRaises(ReglaNegocio):
            self.servicio.ejecutar(Solicitud(self.op + "V", "cancelar", self.cupo,
                                           "INI-001", r["asesoria_id"]))
        self.assertEqual(self.b.cupos.find_one({"_id": self.cupo})["asesoria_id"],
                         nuevo["asesoria_id"])
        # La respuesta idempotente es histórica: no vuelve a reservar ni cancelar.
        self.assertTrue(self.servicio.ejecutar(self.solicitud())["repetida"])

    def test_07_fallo_rollback_cancelacion(self):
        r = self.servicio.ejecutar(self.solicitud())
        s = Solicitud(self.op + "C", "cancelar", self.cupo, "INI-001", r["asesoria_id"])
        with self.assertRaises(FalloDidactico): self.servicio.ejecutar(s, fallo=True)
        self.assertEqual(self.b.cupos.find_one({"_id": self.cupo})["estado"], "reservado")
        self.assertEqual(self.b.asesorias.find_one({"_id": r["asesoria_id"]})["estado"],
                         "programada")
        self.assertIsNone(self.b.operaciones.find_one({"_id": s.id_operacion}))

    def test_08_indice_y_validador(self):
        r = self.servicio.ejecutar(self.solicitud())
        copia = self.b.asesorias.find_one({"_id": r["asesoria_id"]})
        copia["_id"] = "COPIA-" + uuid4().hex
        with self.assertRaises(DuplicateKeyError): self.b.asesorias.insert_one(copia)
        with self.assertRaises(OperationFailure) as e:
            self.b.cupos.insert_one({"_id": "MAL-" + uuid4().hex,
                "estado": "disponible", "temas": [], "fecha_programada": "2026-12-01"})
        self.assertEqual(e.exception.code, 121)

    def test_09_atomicidad_local(self):
        b = self.b.atomic_demo
        b.insert_one({"_id": self.cupo, "estado": "disponible"})
        barrera = Barrier(2)
        def invocar(n):
            barrera.wait(timeout=5)
            return b.update_one({"_id": self.cupo, "estado": "disponible"},
                {"$set": {"estado": "reservado", "ganador": n}}).modified_count
        with ThreadPoolExecutor(max_workers=2) as pool:
            f = [pool.submit(invocar, i) for i in range(2)]
            resultados = [x.result(timeout=25) for x in f]
        self.assertEqual(sum(resultados), 1)

    def test_10_iniciativa_ausente(self):
        with self.assertRaises(ReglaNegocio):
            self.servicio.ejecutar(self.solicitud(iniciativa="NO-EXISTE"))
        self.assertEqual(self.b.cupos.find_one({"_id": self.cupo})["estado"], "disponible")


if __name__ == "__main__": unittest.main(verbosity=2)
