"""Pruebas de la política de control; no sustituyen un replica set real."""
import unittest
from unittest.mock import patch
from pymongo.errors import OperationFailure
from ue_s08.dominio import ResultadoPendiente, ReglaNegocio
from ue_s08.transacciones import ejecutar


def error(etiqueta):
    return OperationFailure("Simulado", details={"errorLabels": [etiqueta]})


class Sesion:
    def __init__(self, commits=()):
        self.commits = iter(commits)
        self.in_transaction = False
        self.cuerpos = self.confirmaciones = self.abortos = 0

    def __enter__(self): return self
    def __exit__(self, *args): return False
    def start_transaction(self, **kw):
        self.cuerpos += 1; self.in_transaction = True
    def commit_transaction(self):
        self.confirmaciones += 1
        e = next(self.commits, None)
        if e: raise e
        self.in_transaction = False
    def abort_transaction(self):
        self.abortos += 1; self.in_transaction = False


class Cliente:
    def __init__(self, s): self.s = s
    def start_session(self): return self.s


@patch("ue_s08.transacciones.time.sleep", return_value=None)
class Reintentos(unittest.TestCase):
    def test_commit_desconocido_no_repite_cuerpo(self, _):
        s = Sesion([error("UnknownTransactionCommitResult"), None])
        self.assertEqual(ejecutar(Cliente(s), lambda x: "ok"), "ok")
        self.assertEqual((s.cuerpos, s.confirmaciones), (1, 2))

    def test_commit_desconocido_acotado(self, _):
        s = Sesion([error("UnknownTransactionCommitResult") for i in range(3)])
        with self.assertRaises(ResultadoPendiente):
            ejecutar(Cliente(s), lambda x: "ok")
        self.assertEqual((s.cuerpos, s.confirmaciones), (1, 3))

    def test_transitorio_repite_cuerpo(self, _):
        s = Sesion()
        def trabajo(x):
            if x.cuerpos == 1: raise error("TransientTransactionError")
            return "ok"
        self.assertEqual(ejecutar(Cliente(s), trabajo), "ok")
        self.assertEqual((s.cuerpos, s.abortos), (2, 1))

    def test_transitorio_agotado(self, _):
        s = Sesion()
        def trabajo(x): raise error("TransientTransactionError")
        with self.assertRaises(OperationFailure): ejecutar(Cliente(s), trabajo)
        self.assertEqual(s.cuerpos, 3)

    def test_negocio_no_reintenta(self, _):
        s = Sesion()
        def trabajo(x): raise ReglaNegocio("No disponible")
        with self.assertRaises(ReglaNegocio): ejecutar(Cliente(s), trabajo)
        self.assertEqual((s.cuerpos, s.abortos, s.confirmaciones), (1, 1, 0))
