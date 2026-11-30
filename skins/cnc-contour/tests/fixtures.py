"""Offline DXF fixtures; ezdxf 1.4.5 is a test-only dependency."""
import argparse
import math
from pathlib import Path
import ezdxf
from ezdxf.math import Vec3

ROOT = Path(__file__).resolve().parents[1] / 'fixtures'
SHAPES = {
    'step': [(0, 30), (-20, 30), (-20, 25), (-50, 25)],
    'chamfer-arc': [(0, 30), (-18, 30), (-20, 28), (-20, 25), (-45, 25)],
}


def build():
    for name, points in SHAPES.items():
        doc = ezdxf.new('R2000')
        doc.units = 4
        doc.header['$MEASUREMENT'] = 1
        ms = doc.modelspace()
        for a, b in zip(points, points[1:]):
            ms.add_line((*a, 0), (*b, 0))
        if name == 'chamfer-arc':
            ms.add_arc((-45, 20, 0), 5, 90, 180)
            ms.add_line((-50, 20, 0), (-50, 15, 0))
        doc.saveas(ROOT / (name + '.dxf'))


def p(point):
    return Vec3(*point, 0)


def validate():
    for name, points in SHAPES.items():
        doc = ezdxf.readfile(ROOT / (name + '.dxf'))
        assert doc.units == 4 and doc.header['$MEASUREMENT'] == 1
        assert doc.dxfversion == 'AC1015' and not doc.audit().has_errors
        assert len(doc.blocks.get('*Paper_Space')) == 0
        entities = list(doc.modelspace())
        count = len(points) - 1
        assert [item.dxftype() for item in entities] == ['LINE']*count + (
            ['ARC', 'LINE'] if name == 'chamfer-arc' else [])
        for e, (a,b) in zip(entities, zip(points, points[1:])):
            assert e.dxf.start.isclose(p(a)) and e.dxf.end.isclose(p(b))
            assert not e.dxf.start.isclose(e.dxf.end)
        if name == 'chamfer-arc':
            diagonal = entities[1]
            assert math.isclose((diagonal.dxf.end-diagonal.dxf.start).magnitude, math.sqrt(8))
            a, line = entities[-2:]
            assert a.dxf.center.isclose(p((-45, 20))) and a.dxf.radius == 5
            assert a.start_point.isclose(p((-45, 25))) and a.end_point.isclose(p((-50, 20)))
            assert line.dxf.start.isclose(a.end_point) and line.dxf.end.isclose(p((-50, 15)))
            # Adjacent line directions must be perpendicular to the physical arc radius.
            before = entities[-3].dxf.end - entities[-3].dxf.start
            after = line.dxf.end - line.dxf.start
            assert math.isclose(before.dot(a.start_point-a.dxf.center), 0, abs_tol=1e-8)
            assert math.isclose(after.dot(a.end_point-a.dxf.center), 0, abs_tol=1e-8)
        assert not entities[0].dxf.start.isclose(entities[-1].dxf.end)
        print(f'{name}: {len(entities)} entities; millimetres, ordered open chain, import audit clean')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--write', action='store_true')
    if parser.parse_args().write:
        build()
    validate()
