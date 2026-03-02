"""
seed_stress_test.py
====================
Script de prueba de estrés para la base de datos de udfit-app.
Inserta al menos 100 registros en cada tabla del modelo académico.

Uso:
    cd /Users/watchfulink/Desktop/udfit-app/Backend
    source env/bin/activate
    python ../seed_stress_test.py
"""

import os
import sys
import random
import decimal
import time
from pathlib import Path

# ---------------------------------------------------------------------------
# Configuración del entorno Django
# ---------------------------------------------------------------------------
BACKEND_DIR = Path(__file__).resolve().parent / "Backend"
sys.path.insert(0, str(BACKEND_DIR))
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "udfitapp.settings")

import django
django.setup()

from academic.models import (
    UsuarioAcademico,
    TipoUsuario,
    Institucion,
    DatosUsuario,
    Platillo,
    Ingrediente,
    IngredientePlatillo,
)

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

N = 100  # Registros base a insertar por tabla

def log(msg: str) -> None:
    print(f"[seed] {msg}")

def bold(msg: str) -> str:
    return f"\033[1m{msg}\033[0m"

# ---------------------------------------------------------------------------
# Datos de muestra
# ---------------------------------------------------------------------------

TIPOS_USUARIO = [
    "Médico", "Nutriólogo", "Paciente", "Administrador", "Enfermero",
    "Estudiante", "Entrenador", "Dietista", "Fisioterapeuta", "Coordinador",
]

INSTITUCIONES = [
    "Universidad de Monterrey", "Instituto Tecnológico de Monterrey",
    "Universidad Autónoma de Nuevo León", "Hospital San José", "Clínica Médica Norte",
    "Centro de Salud Del Valle", "Universidad Iberoamericana", "IMSS Monterrey",
    "ISSSTE Guadalajara", "Hospital general CDMX", "Clínica Santa Fe",
    "Universidad La Salle", "Hospital Christus Muguerza", "UNAM", "IPN",
]

NOMBRES = [
    "Alejandro","Beatriz","Carlos","Diana","Eduardo","Fernanda","Gonzalo",
    "Hilda","Iván","Julia","Kevin","Laura","Marcos","Natalia","Oscar",
    "Patricia","Quintín","Rosa","Sergio","Teresa","Ulises","Valentina",
    "Walter","Ximena","Yahir","Zara","Adrián","Bárbara","César","Daniela",
    "Emilio","Fátima","Germán","Helena","Ignacio","Jimena","Leonardo",
    "María","Nicolás","Olga","Pablo","Quetzalli","Rodrigo","Sofía",
    "Tomás","Ursula","Víctor","Wendy","Xóchitl","Yolanda","Zacarías",
]

APELLIDOS = [
    "García","Hernández","López","Martínez","González","Pérez","Rodríguez",
    "Sánchez","Ramírez","Torres","Flores","Rivera","Mendoza","Jiménez",
    "Castro","Cruz","Morales","Ortiz","Reyes","Gutiérrez","Vargas","Díaz",
    "Navarro","Ruiz","Medina","Aguilar","Fuentes","Rojas","Herrera","Vega",
    "Delgado","Cabrera","Muñoz","Núñez","Ramos","Mora","Silva","Guerrero",
    "Cortés","Espinoza","Estrada","Romero","Figueroa","Ríos","Serrano",
    "Molina","León","Alvarado","Suárez","Ibáñez","Soto","Mejía","Bravo",
]

CALLES = [
    "Av. Constitución", "Calle Morelos", "Blvd. Independencia",
    "Calle Juárez", "Av. Reforma", "Blvd. Kukulcán", "Calle 5 de Mayo",
    "Av. Universidad", "Calle Hidalgo", "Blvd. Manuel Ávila Camacho",
    "Av. Insurgentes", "Calle Libertad", "Blvd. Adolfo López Mateos",
]

CIUDADES = [
    "Monterrey", "Guadalajara", "CDMX", "Tijuana", "León", "Puebla",
    "Mérida", "Querétaro", "San Luis Potosí", "Culiacán",
]

ESTATUS = ["activo", "inactivo", "suspendido", "pendiente"]

# Platillos de muestra
PLATILLOS_BASE = [
    ("Tacos de Pastor", "Tortillas con carne de cerdo marinada, cebolla y cilantro"),
    ("Enchiladas Verdes", "Tortillas bañadas en salsa verde con pollo desmenuzado"),
    ("Chiles Rellenos", "Pimiento poblano relleno de queso y capeado"),
    ("Pozole Rojo", "Caldo de maíz cacahuazintle con cerdo y chile guajillo"),
    ("Tamales de Rajas", "Masa de maíz con rajas de chile poblano y crema"),
    ("Sopa de Lima", "Caldo de pollo con jugo de lima y tiras de tortilla"),
    ("Mole Poblano", "Salsa compleja con chiles secos y chocolate sobre pollo"),
    ("Cochinita Pibil", "Cerdo marinado en achiote cocido lentamente"),
    ("Tostadas de Tinga", "Tostadas con guisado de pollo en chipotle"),
    ("Caldo de Res", "Caldo con verduras y carne de res de corte largo"),
    ("Arroz con Leche", "Postre de arroz cocido en leche con canela"),
    ("Quesadillas de Huitlacoche", "Tortillas de harina con hongo de maíz"),
    ("Tlayuda", "Tortilla grande horneada con frijoles negros y tasajo"),
    ("Menudo", "Caldo de res con tripa y chile"),
    ("Birria de Res", "Guisado de res en caldo de chile cascabel"),
    ("Sopes de Frijol", "Masa gruesa con frijoles refritos y crema"),
    ("Molletes", "Pan birote con frijoles y queso gratinado"),
    ("Elote en Vaso", "Granos de elote con crema, queso y chile en polvo"),
    ("Ceviche de Camarón", "Camarón cocido en limón con jitomate y cebolla"),
    ("Enfrijoladas", "Tortillas bañadas en salsa de frijol negro"),
    ("Bowl de Açaí", "Puré de açaí con granola, plátano y miel"),
    ("Ensalada César", "Lechuga romana con aderezo césar y crutones"),
    ("Wrap de Atún", "Tortilla integral con atún, aguacate y espinaca"),
    ("Smoothie de Mango", "Bebida de mango, yogur natural y hielo"),
    ("Avena con Frutas", "Avena cocida con trozos de fresa, kiwi y plátano"),
    ("Pollo a la Plancha", "Pechuga de pollo a la plancha con limón y especias"),
    ("Filete de Tilapia", "Filete de pescado al vapor con vegetales"),
    ("Pasta Integral", "Pasta con salsa de tomate natural y albahaca fresca"),
    ("Burrito Fitness", "Tortilla integral con arroz integral, frijoles y aguacate"),
    ("Omelette de Espinaca", "Huevos batidos con espinaca, jitomate y queso light"),
    ("Chilaquiles Verdes", "Totopos en salsa verde con crema y queso"),
    ("Huevos Rancheros", "Huevos estrellados sobre tortilla con salsa roja"),
    ("Panqué de Plátano", "Bizcocho esponjoso con plátano maduro sin azúcar añadida"),
    ("Licuado de Nopal", "Bebida de nopal, pepino, limón y agua"),
    ("Agua de Jamaica", "Infusión de flor de jamaica con hielo"),
    ("Fruta con Chamoy", "Mezcla de frutas con chamoy, limón y chile en polvo"),
    ("Hotcakes Integrales", "Panqueques de harina integral con miel de abeja"),
    ("Yogur con Granola", "Yogur griego natural con granola artesanal y miel"),
    ("Tostadas de Aguacate", "Tostadas crujientes con guacamole y jitomate cherry"),
    ("Sándwich de Pavo", "Pan integral con pechuga de pavo, lechuga y mostaza"),
]


_PLATILLOS_EXTRA = [
    (f"Platillo Especial {i}", f"Descripción detallada del platillo especial número {i} con ingredientes variados")
    for i in range(1, 461)
]
PLATILLOS_COMPLETOS = PLATILLOS_BASE + _PLATILLOS_EXTRA  # 500 total

# Ingredientes de muestra
INGREDIENTES_BASE = [
    ("Pechuga de Pollo",    165.0,  "100g",          "proteina"),
    ("Carne de Res",        250.0,  "100g",          "proteina"),
    ("Salmón",              208.0,  "100g",          "proteina"),
    ("Atún en Agua",        116.0,  "100g",          "proteina"),
    ("Huevo Entero",         78.0,  "1 unidad",      "proteina"),
    ("Claras de Huevo",      17.0,  "1 unidad",      "proteina"),
    ("Frijoles Negros",     132.0,  "100g",          "carbohidrato"),
    ("Arroz Blanco",        130.0,  "100g",          "carbohidrato"),
    ("Arroz Integral",      112.0,  "100g",          "carbohidrato"),
    ("Papa",                 77.0,  "100g",          "carbohidrato"),
    ("Camote",               86.0,  "100g",          "carbohidrato"),
    ("Avena",               389.0,  "100g",          "carbohidrato"),
    ("Pan Integral",        247.0,  "2 rebanadas",   "carbohidrato"),
    ("Tortilla de Maíz",     94.0,  "1 pieza",       "carbohidrato"),
    ("Tortilla de Harina",  146.0,  "1 pieza",       "carbohidrato"),
    ("Pasta Integral",      351.0,  "100g",          "carbohidrato"),
    ("Aceite de Oliva",     884.0,  "100ml",         "grasa"),
    ("Aguacate",            160.0,  "100g",          "grasa"),
    ("Mantequilla",         717.0,  "100g",          "grasa"),
    ("Almendras",           579.0,  "30g",           "grasa"),
    ("Nuez",                654.0,  "30g",           "grasa"),
    ("Chía",                486.0,  "30g",           "grasa"),
    ("Linaza",              534.0,  "30g",           "grasa"),
    ("Jitomate",             18.0,  "100g",          "vegetal"),
    ("Lechuga",              15.0,  "100g",          "vegetal"),
    ("Espinaca",             23.0,  "100g",          "vegetal"),
    ("Brócoli",              55.0,  "100g",          "vegetal"),
    ("Zanahoria",            41.0,  "100g",          "vegetal"),
    ("Cebolla",              40.0,  "100g",          "vegetal"),
    ("Ajo",                 149.0,  "10g",           "vegetal"),
    ("Chile Poblano",        20.0,  "1 pieza",       "vegetal"),
    ("Calabaza",             17.0,  "100g",          "vegetal"),
    ("Nopal",                16.0,  "100g",          "vegetal"),
    ("Pepino",               16.0,  "100g",          "vegetal"),
    ("Apio",                 16.0,  "100g",          "vegetal"),
    ("Plátano",              89.0,  "1 pieza",       "fruta"),
    ("Manzana",              52.0,  "1 pieza",       "fruta"),
    ("Naranja",              47.0,  "1 pieza",       "fruta"),
    ("Mango",                60.0,  "100g",          "fruta"),
    ("Fresa",                32.0,  "100g",          "fruta"),
    ("Papaya",               43.0,  "100g",          "fruta"),
    ("Kiwi",                 61.0,  "1 pieza",       "fruta"),
    ("Uvas",                 69.0,  "100g",          "fruta"),
    ("Melón",                34.0,  "100g",          "fruta"),
    ("Sandía",               30.0,  "100g",          "fruta"),
    ("Leche Entera",         61.0,  "100ml",         "lacteo"),
    ("Leche Descremada",     35.0,  "100ml",         "lacteo"),
    ("Yogur Natural",        59.0,  "100g",          "lacteo"),
    ("Queso Fresco",        264.0,  "30g",           "lacteo"),
    ("Queso Manchego",      370.0,  "30g",           "lacteo"),
    ("Crema Ácida",         198.0,  "30g",           "lacteo"),
    ("Jocoque",              64.0,  "100g",          "lacteo"),
    ("Proteína en Polvo",   120.0,  "30g",           "otro"),
    ("Miel de Abeja",       304.0,  "20ml",          "otro"),
    ("Salsa de Soya",        53.0,  "15ml",          "otro"),
    ("Caldo de Pollo",       15.0,  "240ml",         "otro"),
    ("Vinagre de Manzana",    3.0,  "15ml",          "otro"),
    ("Mostaza",              66.0,  "15g",           "otro"),
    ("Salsa Valentina",       4.0,  "10ml",          "otro"),
    ("Limón",                29.0,  "1 pieza",       "fruta"),
]

_INGREDIENTES_EXTRA = [
    (f"Ingrediente Extra {i}", round(random.uniform(10, 500), 2), f"{random.randint(10,300)}g", random.choice(["proteina","carbohidrato","grasa","vegetal","fruta","lacteo","otro"]))
    for i in range(1, 941)
]  # 60 base + 940 extra = 1000 total
INGREDIENTES_COMPLETOS = INGREDIENTES_BASE + _INGREDIENTES_EXTRA  # ~108 total

# ---------------------------------------------------------------------------
# Funciones de inserción
# ---------------------------------------------------------------------------

def seed_tipo_usuario() -> list:
    log(f"Insertando TipoUsuario (objetivo {N}+)...")
    tipos = []
    # Primeros 10 específicos
    for t in TIPOS_USUARIO:
        obj, _ = TipoUsuario.objects.get_or_create(tipo=t)
        tipos.append(obj)
    # Rellenar hasta N
    for i in range(len(TIPOS_USUARIO), N):
        obj, _ = TipoUsuario.objects.get_or_create(tipo=f"Tipo Usuario {i+1}")
        tipos.append(obj)
    log(f"  -> TipoUsuario total: {TipoUsuario.objects.count()}")
    return tipos


def seed_institucion() -> list:
    log(f"Insertando Institucion (objetivo {N}+)...")
    instituciones = []
    for nombre in INSTITUCIONES:
        obj, _ = Institucion.objects.get_or_create(nombre=nombre)
        instituciones.append(obj)
    for i in range(len(INSTITUCIONES), N):
        obj, _ = Institucion.objects.get_or_create(nombre=f"Institución #{i+1}")
        instituciones.append(obj)
    log(f"  -> Institucion total: {Institucion.objects.count()}")
    return instituciones


def seed_usuario_academico() -> list:
    log(f"Insertando UsuarioAcademico (objetivo {N}+)...")
    usuarios = []
    existing = set(UsuarioAcademico.objects.values_list("username", flat=True))
    created = 0
    idx = 1
    while created < N:
        username = f"usuario_{idx:04d}"
        if username not in existing:
            try:
                u = UsuarioAcademico.objects.create(
                    username=username,
                    email=f"user{idx:04d}@udfit.edu.mx",
                    password=f"hashed_pass_{idx}",
                    codigo_institucional=f"UDFIT{idx:05d}",
                )
                usuarios.append(u)
                existing.add(username)
                created += 1
            except Exception:
                pass
        else:
            existing_obj = UsuarioAcademico.objects.get(username=username)
            usuarios.append(existing_obj)
            created += 1
        idx += 1
    log(f"  -> UsuarioAcademico total: {UsuarioAcademico.objects.count()}")
    return usuarios


def seed_datos_usuario(usuarios, tipos, instituciones) -> None:
    log(f"Insertando DatosUsuario (objetivo {N}+)...")
    created = 0
    for i, usuario in enumerate(usuarios[:N]):
        if DatosUsuario.objects.filter(usuario_academico=usuario).exists():
            created += 1
            continue
        DatosUsuario.objects.create(
            usuario_academico=usuario,
            tipo_usuario=random.choice(tipos),
            institucion=random.choice(instituciones),
            nombre=random.choice(NOMBRES),
            apellido=random.choice(APELLIDOS),
            direccion=f"{random.choice(CALLES)} #{random.randint(1, 9999)}, {random.choice(CIUDADES)}",
            celular=f"+52 81 {random.randint(1000,9999)} {random.randint(1000,9999)}",
            estatus=random.choice(ESTATUS),
        )
        created += 1
    log(f"  -> DatosUsuario total: {DatosUsuario.objects.count()}")


def seed_ingredientes() -> list:
    log(f"Insertando Ingrediente (objetivo {N}+)...")
    ingredientes = []
    for nombre, cal, porcion, tipo in INGREDIENTES_COMPLETOS:
        obj, _ = Ingrediente.objects.get_or_create(
            nombre=nombre,
            defaults={
                "calorias": decimal.Decimal(str(cal)),
                "porcion": porcion,
                "tipo": tipo,
            }
        )
        ingredientes.append(obj)
    log(f"  -> Ingrediente total: {Ingrediente.objects.count()}")
    return ingredientes


def seed_platillos() -> list:
    log(f"Insertando Platillo (objetivo {N}+)...")
    platillos = []
    for nombre, descripcion in PLATILLOS_COMPLETOS:
        cal = decimal.Decimal(str(round(random.uniform(150, 900), 2)))
        obj, _ = Platillo.objects.get_or_create(
            nombre=nombre,
            defaults={"descripcion": descripcion, "calorias_totales": cal}
        )
        platillos.append(obj)
    log(f"  -> Platillo total: {Platillo.objects.count()}")
    return platillos


def seed_ingrediente_platillo(platillos: list, ingredientes: list) -> None:
    """
    Crea al menos N relaciones IngredientePlatillo únicas (platillo + ingrediente).
    Cada platillo recibe entre 2 y 6 ingredientes aleatorios.
    """
    log(f"Insertando IngredientePlatillo (objetivo {N}+)...")
    created = 0
    porciones_ejemplo = [
        "50g", "100g", "150g", "200g", "250g",
        "1 taza", "2 tazas", "1/2 taza",
        "1 pieza", "2 piezas",
        "30ml", "60ml", "120ml",
        "1 cucharada", "2 cucharadas",
    ]

    # Iterar platillos en orden y asignar ingredientes aleatorios
    for platillo in platillos:
        if created >= N:
            # Aseguramos al menos N, pero seguimos para llenar otros platillos
            pass
        cantidad = random.randint(2, 6)
        candidatos = random.sample(ingredientes, min(cantidad, len(ingredientes)))
        for ing in candidatos:
            if IngredientePlatillo.objects.filter(platillo=platillo, ingrediente=ing).exists():
                continue
            porcion = random.choice(porciones_ejemplo)
            cal = decimal.Decimal(str(round(float(ing.calorias) * random.uniform(0.5, 2.5), 2)))
            IngredientePlatillo.objects.create(
                platillo=platillo,
                ingrediente=ing,
                descripcion=f"{porcion} de {ing.nombre} para {platillo.nombre}",
                calorias_totales=cal,
                porcion_total=porcion,
            )
            created += 1

    log(f"  -> IngredientePlatillo total: {IngredientePlatillo.objects.count()}")


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main():
    print()
    print(bold("=" * 60))
    print(bold("   SEED STRESS TEST — udfit-app"))
    print(bold("=" * 60))
    print(f"  Objetivo: al menos {N} registros por tabla\n")

    start = time.time()

    tipos        = seed_tipo_usuario()
    instituciones = seed_institucion()
    usuarios     = seed_usuario_academico()
    seed_datos_usuario(usuarios, tipos, instituciones)
    ingredientes = seed_ingredientes()
    platillos    = seed_platillos()
    seed_ingrediente_platillo(platillos, ingredientes)

    elapsed = time.time() - start

    print()
    print(bold("=" * 60))
    print(bold("   RESUMEN FINAL"))
    print(bold("=" * 60))
    print(f"  TipoUsuario         : {TipoUsuario.objects.count():>6} registros")
    print(f"  Institucion         : {Institucion.objects.count():>6} registros")
    print(f"  UsuarioAcademico    : {UsuarioAcademico.objects.count():>6} registros")
    print(f"  DatosUsuario        : {DatosUsuario.objects.count():>6} registros")
    print(f"  Ingrediente         : {Ingrediente.objects.count():>6} registros")
    print(f"  Platillo            : {Platillo.objects.count():>6} registros")
    print(f"  IngredientePlatillo : {IngredientePlatillo.objects.count():>6} registros")
    print(bold("-" * 60))
    print(f"  Tiempo total: {elapsed:.2f}s")
    print(bold("=" * 60))
    print()


if __name__ == "__main__":
    main()
