import unittest
from ue_s08.dominio import Solicitud, ReglaNegocio, respuesta_repetida


class Dominio(unittest.TestCase):
    def test_identificador_no_es_filtro(self):
        with self.assertRaises(ReglaNegocio):
            Solicitud({"$ne": None}, "reservar", "C-1", "INI-001").validar()

    def test_entrada_ausente(self):
        with self.assertRaises(ReglaNegocio):
            Solicitud("", "reservar", "C-1", "INI-001").validar()

    def test_cancelacion_exige_asesoria(self):
        with self.assertRaises(ReglaNegocio):
            Solicitud("X", "cancelar", "C-1", "INI-001").validar()

    def test_respuesta_no_cambia_el_registro(self):
        s = Solicitud("X", "reservar", "C-1", "INI-001").validar()
        op = {"solicitud": s.carga(), "resultado": {"repetida": False}}
        self.assertTrue(respuesta_repetida(op, s)["repetida"])
        self.assertFalse(op["resultado"]["repetida"])

    def test_reuso_distinto_rechazado(self):
        s = Solicitud("X", "reservar", "C-1", "INI-001")
        otra = Solicitud("X", "reservar", "C-2", "INI-001")
        with self.assertRaises(ReglaNegocio):
            respuesta_repetida({"solicitud": s.carga()}, otra)
