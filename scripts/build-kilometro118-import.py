"""Extract the supplied Kilómetro 118 issue into local assets and a repeatable SQL import.

Requires PyMuPDF and Pillow in the Python environment used to run this script.
"""

from __future__ import annotations

import json
import re
import unicodedata
from pathlib import Path

import pymupdf
from PIL import Image
from io import BytesIO


ROOT = Path(__file__).resolve().parents[1]
PDF_PATH = Path(r"C:\Users\RoDriGo\Downloads\Kilometro_118_Arque_ (1).pdf")
DATA_PATH = ROOT / "src" / "data" / "kilometro118.json"
SQL_PATH = ROOT / "supabase" / "imports" / "kilometro118.sql"
IMAGE_DIR = ROOT / "public" / "images" / "kilometro118"

CATEGORIES = [
    {"name": "Comunidad", "slug": "comunidad", "description": "Historias y vida comunitaria de Arque.", "sort_order": 1},
    {"name": "Editorial", "slug": "editorial", "description": "Opinión y análisis de la edición.", "sort_order": 2},
    {"name": "Infraestructura", "slug": "infraestructura", "description": "Obras, caminos y servicios para Arque.", "sort_order": 3},
    {"name": "Actualidad", "slug": "actualidad", "description": "Coyuntura y organización local.", "sort_order": 4},
    {"name": "Economía", "slug": "economia", "description": "Producción, agricultura y economía local.", "sort_order": 5},
    {"name": "Territorio", "slug": "territorio", "description": "Río, paisaje y riesgos del valle.", "sort_order": 6},
    {"name": "Viajes", "slug": "viajes", "description": "Transporte y datos útiles para llegar a Arque.", "sort_order": 7},
    {"name": "Historia", "slug": "historia", "description": "Memoria e historia del municipio.", "sort_order": 8},
    {"name": "Patrimonio", "slug": "patrimonio", "description": "Arquitectura y patrimonio construido.", "sort_order": 9},
    {"name": "Cultura", "slug": "cultura", "description": "Sabores, fiestas y tradiciones de Arque.", "sort_order": 10},
    {"name": "Turismo", "slug": "turismo", "description": "Atractivos, recorridos y relatos locales.", "sort_order": 11},
    {"name": "Deportes", "slug": "deportes", "description": "Encuentros y deporte comunal de Arque.", "sort_order": 12},
]

# Metadata and cover photographs follow the section titles and page numbers in the PDF.
ARTICLES = [
    {
        "page": 2, "title": "Un valle que habla por sí mismo", "slug": "un-valle-que-habla-por-si-mismo",
        "subtitle": None,
        "excerpt": "Un municipio que se mira desde lo que se ve en sus calles y se escucha en sus comunidades.",
        "category": "comunidad", "format": "editorial", "cover_xref": 25,
        "cover_alt": "Letrero de bienvenida a Arque junto al valle y las montañas.",
    },
    {
        "page": 3, "title": "Arque no puede seguir esperando la próxima gestión", "slug": "arque-no-puede-seguir-esperando",
        "subtitle": None,
        "excerpt": "Uno de los primeros municipios de la República necesita agua, caminos seguros y un patrimonio cuidado, con fechas y presupuestos a la vista de todos.",
        "category": "editorial", "format": "editorial", "cover_xref": 33,
        "cover_alt": "Plaza de Arque bajo árboles y palmeras.",
    },
    {
        "page": 4, "title": "Una sala llena de cuentas pendientes", "slug": "una-sala-llena-de-cuentas-pendientes",
        "subtitle": "Arque pide agua, caminos y el Puente María",
        "excerpt": "Las comunidades llevan al plan quinquenal pozos, aulas y riego, mientras reclaman obras que la falta de presupuesto mantiene en espera.",
        "category": "comunidad", "format": "reportage", "cover_xref": 14, "cover_page": 1,
        "cover_alt": "Comunarias siguen el debate en una reunión comunal de Arque.", "featured": True,
    },
    {
        "page": 5, "title": "Agua, aulas y riego: la lista que cada comunidad llevó", "slug": "agua-aulas-y-riego-la-lista-de-las-comunidades",
        "subtitle": None,
        "excerpt": "Los pedidos entregados en julio a la Alcaldía deben orientar la inversión municipal del próximo quinquenio.",
        "category": "infraestructura", "format": "reportage", "cover_xref": 47,
        "cover_alt": "Camino de ripio que une comunidades de Arque.",
    },
    {
        "page": 6, "title": "El Puente María sigue sin cruzar", "slug": "el-puente-maria-sigue-sin-cruzar",
        "subtitle": None,
        "excerpt": "La falta de recursos en la Gobernación frena el puente; el asfaltado hacia Arque aparece recién en las proyecciones de 2027.",
        "category": "infraestructura", "format": "news", "cover_xref": 55,
        "cover_alt": "Un hombre empuja una carretilla sobre el lecho embarrado del río.",
    },
    {
        "page": 7, "title": "Emergencia sindical por decretos y detención de dirigente", "slug": "emergencia-sindical-por-decretos-y-detencion",
        "subtitle": None,
        "excerpt": "El ampliado de Arque debatió el rechazo a decretos del Gobierno, el proceso contra el dirigente campesino Nelson Virreira y el seguimiento de sus acuerdos.",
        "category": "actualidad", "format": "chronicle", "cover_xref": 40, "cover_page": 4,
        "cover_alt": "Dirigentes y bases en el salón de reuniones de Arque.",
        "media_xrefs": [],
    },
    {
        "id": 16, "page": 7, "title": "«No hay plata» para los premios", "slug": "no-hay-plata-para-los-premios",
        "subtitle": None,
        "excerpt": "La dirigencia reclama que la Alcaldía no cubra el material prometido para el campeonato.",
        "category": "deportes", "format": "news", "cover_xref": 64,
        "cover_alt": "Partido de fútbol en la cancha comunal de césped sintético, rodeada de cerros.",
    },
    {
        "page": 8, "title": "De la tierra al mercado: así se sostiene Arque", "slug": "de-la-tierra-al-mercado",
        "subtitle": None,
        "excerpt": "Trigo, papa, maíz y frutales de valle, junto con ganado menor y comercio de cercanía, alimentan a las familias.",
        "category": "economia", "format": "reportage", "cover_xref": 72,
        "cover_alt": "Parcela de cultivo al pie de las serranías de Arque.",
    },
    {
        "page": 9, "title": "El río que da vida y quita casas", "slug": "el-rio-que-da-vida-y-quita-casas",
        "subtitle": None,
        "excerpt": "Las lluvias convierten el cauce en frontera: aíslan comunidades, entierran parcelas y obligan a empezar de nuevo.",
        "category": "territorio", "format": "reportage", "cover_xref": 79,
        "cover_alt": "El río Arque crecido, con sedimentos al pie de las laderas.",
    },
    {
        "page": 10, "title": "Viajar a Arque: salir temprano y volver a tiempo", "slug": "viajar-a-arque-salir-temprano-y-volver-a-tiempo",
        "subtitle": None,
        "excerpt": "La capital provincial está a unos 131 kilómetros de Cochabamba por carretera; el viaje supera las tres horas.",
        "category": "viajes", "format": "guide", "cover_xref": 87,
        "cover_alt": "Letrero del Sindicato Mixto de Transporte Primero de Mayo Arque.",
    },
    {
        "page": 11, "title": "La larga travesía: un nombre y dos siglos", "slug": "la-larga-travesia-un-nombre-y-dos-siglos",
        "subtitle": None,
        "excerpt": "Arque fue creado como municipio el 23 de enero de 1826 y vivió el auge y el silencio del ferrocarril.",
        "category": "historia", "format": "chronicle", "cover_xref": 97,
        "cover_alt": "Letrero ferroviario de Arque bajo el cielo de Cochabamba.",
    },
    {
        "page": 12, "title": "El día en que un presidente cayó en Arque", "slug": "el-dia-en-que-un-presidente-cayo-en-arque",
        "subtitle": None,
        "excerpt": "René Barrientos Ortuño murió cuando su helicóptero se estrelló poco después de despegar del pueblo. El busto y su placa mantienen viva la fecha.",
        "category": "historia", "format": "reportage", "cover_xref": 105,
        "cover_alt": "Busto de René Barrientos en la plaza de Arque.",
    },
    {
        "page": 13, "title": "Piedra abajo, adobe arriba y campanas al cielo", "slug": "piedra-abajo-adobe-arriba-y-campanas-al-cielo",
        "subtitle": None,
        "excerpt": "El templo, las casonas y los portales cuentan cómo se levantó el pueblo con lo que daba la montaña.",
        "category": "patrimonio", "format": "reportage", "cover_xref": 113,
        "cover_alt": "Fachada de la iglesia parroquial de Arque.",
    },
    {
        "page": 14, "title": "Pan, flor y maíz en la mesa arqueña", "slug": "pan-flor-y-maiz-en-la-mesa-arquena",
        "subtitle": None,
        "excerpt": "El chillijchi, el sut’u, el pan y las empanadas cuentan cómo los productos de Arque llegan a la mesa y a sus ferias.",
        "category": "cultura", "format": "reportage", "cover_xref": 123,
        "cover_alt": "Plato servido en Arque con arroz, pollo guisado, papa y verduras.",
    },
    {
        "id": 17, "page": 14, "title": "Octubre se viste de devoción", "slug": "octubre-se-viste-de-devocion",
        "subtitle": None,
        "excerpt": "La Virgen del Rosario convoca al pueblo y a las comunidades de altura durante tres días.",
        "category": "cultura", "format": "chronicle", "cover_xref": 113, "cover_page": 13,
        "cover_alt": "Fachada del templo parroquial de Arque.", "media_xrefs": [],
    },
    {
        "page": 15, "title": "Caminar Arque: del pueblo al bosque encantado", "slug": "caminar-arque-del-pueblo-al-bosque-encantado",
        "subtitle": None,
        "excerpt": "Calles con sombra, un valle de colores, aguas termales, ruinas y relatos de duendes esperan a quien llega sin prisa.",
        "category": "turismo", "format": "guide", "cover_xref": 132,
        "cover_alt": "Valle de Arque con río, parcelas y serranías.",
    },
    {
        "page": 16, "title": "Quiénes somos en Arque", "slug": "quienes-somos-en-arque",
        "subtitle": None,
        "excerpt": "La Villa de Arque y sus comunidades reúnen a 10.632 habitantes, según el Censo 2024. El quechua y el castellano conviven en las asambleas y en la vida cotidiana.",
        "category": "comunidad", "format": "profile", "cover_xref": 144,
        "cover_alt": "Calle empedrada de Arque entre viviendas y montañas.",
    },
]

EDITION = {
    "title": "Kilómetro 118",
    "slug": "kilometro-118-arque-diciembre-2026",
    "issue_number": 118,
    "subtitle": "Valle, río y memoria · Periódico de Arque",
    "locality": "Arque, Cochabamba · Bolivia",
    # The source gives month/year, not a publication day; day 1 represents that month.
    "issue_date": "2026-12-01",
    "page_count": 16,
    "cover_xref": 14,
    "cover_page": 1,
    "cover_alt": "Comunarias siguen el debate en una reunión comunal de Arque.",
    "editorial_credits": [
        {"role": "Carrera", "name": "Comunicación Social"},
        {"role": "Materia", "name": "Periodismo Digital"},
        {"role": "Docente", "name": "Soto Pareja Juan Carlos"},
        {"role": "Gestión", "name": "2/2026"},
        {"role": "Estudiante", "name": "Lopez Villca Nayely Noelia"},
        {"role": "Estudiante", "name": "Barboza Yapur Linda Betsaida"},
        {"role": "Estudiante", "name": "Sanabria Diaz Rossemary"},
        {"role": "Estudiante", "name": "Camila Avril Morales Villarroel"},
    ],
}

# The PDF sometimes stores adjacent captions in one box. Use the captions
# under each photograph instead of guessing from other text near the image.
PHOTO_CAPTIONS = {
    14: 4, 25: 21, 33: 2, 40: 9, 47: 12, 48: 19,
    55: 0, 56: 1, 57: 4, 64: 8, 71: 10, 72: 11,
    79: 0, 80: 9, 87: 7, 88: 20, 89: 22, 97: 2,
    104: 0, 105: 10, 112: 0, 113: 1, 114: 4, 115: 10, 116: 11,
    123: 0, 124: 1, 125: 2, 132: 2, 133: (3, 0), 134: (3, 1), 135: (3, 2),
    142: 2, 143: 3, 144: 7,
}


def plain_text(value: str) -> str:
    value = unicodedata.normalize("NFC", value.replace("\u00ad", ""))
    for glyph, letters in {"ﬁ": "fi", "ﬂ": "fl", "ﬀ": "ff", "ﬃ": "ffi", "ﬄ": "ffl"}.items():
        value = value.replace(glyph, letters)
    value = re.sub(r"(?<=[^\W\d_])-[ \t]*\n\s*(?=[^\W\d_])", "", value)
    return re.sub(r"\s+", " ", value).strip()


def sql_text(value: str | None) -> str:
    if value is None:
        return "NULL"
    return "'" + value.replace("'", "''") + "'"


class StoryText:
    """Assemble reviewed text boxes in reading order before removing line wraps."""

    def __init__(self, page: pymupdf.Page):
        self.raw = [block[4].strip() for block in page.get_text("blocks", sort=False)]
        self.blocks: list[dict[str, str]] = []

    def text(self, *indices: int) -> str:
        parts = [self.raw[index] for index in indices]
        if len(parts) > 1 and len(parts[0]) == 1 and parts[0].isalpha():
            parts[1] = parts[0] + parts[1]
            parts.pop(0)
        return plain_text("\n".join(parts))

    def heading(self, text: str) -> None:
        self.blocks.append({"type": "heading", "text": text})

    def paragraphs(self, *parts: int | tuple[int, ...]) -> None:
        for part in parts:
            text = self.text(*(part if isinstance(part, tuple) else (part,)))
            self.blocks.append({"type": "paragraph", "text": text})

    def section(self, title: str, index: int, *continuations: int) -> None:
        prefix = r"\s+".join(re.escape(word) for word in title.split())
        match = re.match(prefix + r"\s+", self.raw[index], flags=re.IGNORECASE)
        if not match:
            raise ValueError(f"Expected {title} at the start of box {index}")
        body = self.raw[index][match.end():]
        self.heading(title)
        self.blocks.append({
            "type": "paragraph",
            "text": plain_text("\n".join([body, *(self.raw[i] for i in continuations)])),
        })

    def quote(self, index: int) -> None:
        self.blocks.append({"type": "quote", "text": self.text(index)})

    def list(self, title: str | None, items: list[str]) -> None:
        if title:
            self.heading(title)
        self.blocks.append({"type": "list", "text": "\n".join(items)})

    def labeled(self, index: int) -> str:
        label, detail = self.raw[index].split("\n", 1)
        return f"{label}: {plain_text(detail)}"


def content_blocks(page: pymupdf.Page, article: dict) -> list[dict[str, str]]:
    story = StoryText(page)
    text = story.text
    page_number = article["page"]
    if article["title"] not in text(*range(len(story.raw))):
        raise ValueError(f"Title does not match the PDF on page {page_number}: {article['title']}")

    # Box numbers correspond to this edition. Title, deck and photographs go
    # in their own fields, and boxed data follows the prose it supports.
    if page_number == 2:
        story.paragraphs((31, 32), 34, (35, 36), 37, 39, 40)
    elif page_number == 3:
        story.paragraphs((22, 23), 24)
        story.section("El agua primero", 25)
        story.paragraphs(26)
        story.section("Caminos y puente", 28, 29)
        story.section("El patrimonio no es adorno", 30)
        story.paragraphs(31)
        story.section("Los que se van", 32)
        story.paragraphs(33, 34, 35)
        story.list("Las cuentas de Arque", [text(4), text(5, 6), text(7, 8)])
        story.list("Lo que pedimos", [text(i) for i in (11, 13, 15, 17, 19)])
    elif page_number == 4:
        story.paragraphs((12, 13), 14, 15)
        story.heading("El informe")
        story.paragraphs((17, 18))
        story.heading("Madrugada con el gobernador")
        story.paragraphs(21, 22, 24)
        story.list("El orden de la jornada", [re.sub(r"^\d+º\s+", "", text(i)) for i in range(3, 9)])
    elif page_number == 5:
        story.heading("Del cuaderno de pedidos a la obra")
        story.paragraphs(27, 28, 29)
        story.section("Salud", 30, 31)
        story.section("Quién decide y cómo", 32)
        story.paragraphs(33)
        story.section("Escuela y deporte", 34)
        names = ["Valle Khochi", "Ch’agu", "Perasani", "Tarakachi y Vinto", "Chapapani Chico y sectores"]
        requests = [f"{name}: {plain_text(story.raw[i].splitlines()[-1])}" for i, name in zip(range(3, 8), names)]
        story.list("Pedidos por comunidad", requests)
        story.heading("Para hacer seguimiento")
        story.paragraphs(21, 22, 23, 24)
    elif page_number == 6:
        story.paragraphs((14, 15), 16, 17)
        story.section("Vivir con caminos de tierra", 18)
        story.paragraphs(19, 20)
        story.section("Lo que hace falta aclarar", 21)
        story.paragraphs(22)
        story.section("Mientras tanto", 23)
        story.list("Estado de las obras", [story.labeled(i) for i in (9, 10, 11)])
    elif page_number == 7 and article["slug"] == "no-hay-plata-para-los-premios":
        story.paragraphs(23, 24, 25)
        story.section("Más que un campeonato", 26, 27)
        story.paragraphs(28, 29)
        story.section("Una cancha para todos", 30)
    elif page_number == 7:
        story.paragraphs((11, 12), 13, 14, 19)
        story.section("Cuentas de la Central", 15)
        story.paragraphs(17)
        story.section("Información antes que rumor", 18)
        story.section("Lo local no puede perderse", 20)
        story.paragraphs(21, 22)
        story.list("Cronología", [text(i) for i in range(1, 6)])
    elif page_number == 8:
        story.paragraphs((19, 20), 21)
        story.heading("Semilla que vuelve")
        story.paragraphs((23, 24))
        story.heading("Comerciar con ch’alla y trueque")
        story.paragraphs(27, 28)
        story.list("Productos de Arque", [story.labeled(i) for i in range(12, 17)])
    elif page_number == 9:
        story.paragraphs((16, 17), 18, (19, 20))
        story.section("Cruzar como se puede", 21)
        story.paragraphs(22)
        story.list("Las riadas en cifras", [f"{text(i)}: {text(i + 1)}" for i in (3, 5, 7)])
        story.list("Antes de cruzar", [text(i) for i in (11, 12, 13)])
    elif page_number == 10:
        story.heading("Dónde queda")
        story.paragraphs(47, 48, (49, 50), 51, 52)
        facts = []
        for parts in [(9, 10), (11, 12), (13, 14), (15,), (16,), (17,), (18,)]:
            label, detail = text(*parts).split(" ", 1)
            facts.append(f"{label}: {detail}")
        story.list("Datos para el viaje", facts)
        story.heading("Conversación junto a la parada")
        story.paragraphs(34)
        for i in (35, 37, 39, 41):
            story.paragraphs(i)
            story.quote(i + 1)
        story.paragraphs(43)
        story.section("Consejos de ida y vuelta", 44)
        story.paragraphs(45, 46)
        story.list("Antes de salir", [text(i, i + 1).removeprefix("✓") for i in (24, 26, 28, 30)])
    elif page_number == 11:
        # The leading L of the first paragraph is in the 1996 timeline box.
        timeline, initial = story.raw[11].rsplit("\n", 1)
        story.raw[11] = timeline
        story.raw[12] = initial + story.raw[12]
        story.paragraphs(12, 13)
        story.section("Un mapa que se achica", 14, 15)
        story.section("El tiempo del tren", 16)
        story.paragraphs((17, 18), 19)
        story.section("Memoria con archivo", 20)
        story.paragraphs(21)
        story.list("Fechas clave", [story.labeled(i) for i in range(5, 12)])
    elif page_number == 12:
        story.paragraphs(13, 14, 15)
        story.section("La inscripción", 16)
        story.paragraphs((17, 18))
        story.section("Después del accidente", 19)
        story.paragraphs(20)
        story.section("Una tarea para la escuela", 21)
        story.paragraphs(22)
        story.heading("Cómo mirar un monumento")
        story.paragraphs(4, 5, 6)
    elif page_number == 13:
        story.heading("Un templo que ordena el pueblo")
        story.paragraphs((14, 15), 16)
        story.heading("Materiales del lugar")
        story.paragraphs(18, 19)
        story.heading("Calles que acompañan")
        story.paragraphs(21)
        story.heading("Cuidar lo que queda")
        story.paragraphs(6, 7, 8)
    elif page_number == 14 and article["slug"] == "octubre-se-viste-de-devocion":
        story.paragraphs((24, 25), 26)
        story.section("La música y el vestido", 27)
        story.paragraphs(28)
        story.section("Pasantes y prestes", 29, 30)
        story.paragraphs(31)
        story.section("Volver al pueblo", 32)
        story.paragraphs(33)
        story.section("Cuidar la fiesta", 34, 35)
        story.paragraphs(36, 37)
        story.list("Calendario arqueño", [story.labeled(i) for i in range(19, 24)])
    elif page_number == 14:
        story.paragraphs((11, 12), 13, 14)
        story.section("Del campo a la olla", 15)
        story.paragraphs(16, 17, 18)
        story.list("Para probar", ["Chillijchi: plato de flor de ceibo.", "Sut’u: bebida tradicional.", "Pan y empanadas de queso y dulces."])
    elif page_number == 15:
        story.heading("El Bosque Encantado")
        story.paragraphs((15, 16), 17, 18, 19, 20)
        story.section("Cómo se recoge un relato", 21)
        story.paragraphs(22)
        story.heading("Qué conocer")
        story.paragraphs(23, 24, (26, 27), 28, 29)
        story.section("Turismo que cuide", 30)
        story.paragraphs(31, 6)
        story.list("Recorrido sugerido", [re.sub(r"^\d+\s+", "", text(i)) for i in range(9, 15)])
    elif page_number == 16:
        story.paragraphs((16, 17), 18, 19, 20)
        story.section("Lo que viene", 21)
        story.section("Hablan dos lenguas", 22, 23)
        story.paragraphs(24)
        story.section("Las mujeres presentes", 25)
        story.section("Autoridades y organización", 26)
        story.paragraphs(27, 28)
        story.list("Autoridades en la edición impresa", [story.labeled(i) for i in (9, 10, 11, 12)])
    else:
        raise ValueError(f"No reviewed reading order for page {page_number}")
    return story.blocks


def make_import(pdf: pymupdf.Document) -> dict:
    IMAGE_DIR.mkdir(parents=True, exist_ok=True)
    image_assets: dict[tuple[int, int], dict[str, str]] = {}
    images_by_page: dict[int, list[dict[str, str]]] = {}

    for page_index, page in enumerate(pdf, 1):
        page_images: list[dict[str, str]] = []
        seen: set[int] = set()
        text = StoryText(page)
        for info in page.get_image_info(xrefs=True):
            xref = info.get("xref", 0)
            if not xref or xref in seen or info["width"] < 160 or info["height"] < 100:
                continue
            if xref not in PHOTO_CAPTIONS:
                continue
            seen.add(xref)
            label = PHOTO_CAPTIONS[xref]
            caption = plain_text(text.raw[label[0]].splitlines()[label[1]]) if isinstance(label, tuple) else text.text(label)
            path = f"images/kilometro118/page-{page_index:02d}-x{xref}.webp"
            target = ROOT / "public" / path
            if not target.exists():
                extracted = pdf.extract_image(xref)
                image = Image.open(BytesIO(extracted["image"])).convert("RGB")
                image.thumbnail((1600, 1600), Image.Resampling.LANCZOS)
                image.save(target, "WEBP", quality=84, method=6)
            asset = {
                "path": "/" + path,
                "alt_text": caption or f"Fotografía de Arque incluida en la página {page_index} de Kilómetro 118.",
                "caption": caption or "",
            }
            image_assets[(page_index, xref)] = asset
            page_images.append(asset)
        images_by_page[page_index] = page_images

    articles: list[dict] = []
    for index, article in enumerate(ARTICLES):
        page_number = article["page"]
        cover_page = article.get("cover_page", page_number)
        cover_xref = article["cover_xref"]
        cover_asset = image_assets.get((cover_page, cover_xref))
        if cover_asset is None:
            raise RuntimeError(f"Cover image missing for PDF page {cover_page}, xref {cover_xref}")

        page_media = (images_by_page[page_number] if "media_xrefs" not in article else [
            image_assets[(page_number, xref)] for xref in article["media_xrefs"]
        ])
        media = [
            {**cover_asset, "alt_text": article["cover_alt"]},
            *(item for item in page_media if item["path"] != cover_asset["path"]),
        ]

        content = content_blocks(pdf[page_number - 1], article)

        articles.append({
            "id": article.get("id", page_number - 1),
            "slug": article["slug"],
            "title": article["title"],
            "subtitle": article.get("subtitle"),
            "excerpt": article["excerpt"],
            "category": article["category"],
            "category_name": next(c["name"] for c in CATEGORIES if c["slug"] == article["category"]),
            "format": article["format"],
            "language": "es",
            "page_start": page_number,
            "page_end": page_number,
            "display_order": index + 1,
            "is_featured": bool(article.get("featured")),
            "published_at": "2026-12-01T12:00:00-04:00",
            "date": "Diciembre de 2026",
            "date_time": "2026-12-01",
            "reading_time": max(1, round(sum(len(block["text"].split()) for block in content) / 220)),
            "image": cover_asset["path"],
            "image_alt": article["cover_alt"],
            "image_credit": cover_asset["caption"] or "Kilómetro 118 · Edición universitaria, gestión 2/2026",
            "content": content,
            "media": media,
        })

    edition_image = image_assets[(EDITION["cover_page"], EDITION["cover_xref"])]
    edition = {**EDITION, "cover_image_path": edition_image["path"], "cover_image_alt": EDITION["cover_alt"]}
    return {
        "edition": edition,
        "categories": CATEGORIES,
        "author": {"display_name": "Equipo editorial de Kilómetro 118", "slug": "equipo-editorial-kilometro-118"},
        "articles": articles,
        "source_pdf": "Kilometro_118_Arque_ (1).pdf",
        "media_count": len({item["path"] for article in articles for item in article["media"]}),
    }


def build_sql(data: dict) -> str:
    edition = data["edition"]
    sql = [
        "-- Importación repetible de la edición Kilómetro 118 · Arque, diciembre de 2026.",
        "-- Ejecutar después de supabase/migrations/20261204101705_initial_news_schema.sql.",
        "-- Las imágenes están incluidas en public/images/kilometro118 y se guardan como rutas locales.",
        "begin;",
        "",
        "insert into public.categories (name, slug, description, sort_order, is_active)",
        "values",
    ]
    sql.append(",\n".join(
        "  (" + ", ".join([
            sql_text(category["name"]), sql_text(category["slug"]), sql_text(category["description"]),
            str(category["sort_order"]), "true",
        ]) + ")"
        for category in data["categories"]
    ))
    sql.extend([
        "on conflict (slug) do update set",
        "  name = excluded.name, description = excluded.description,",
        "  sort_order = excluded.sort_order, is_active = true;",
        "",
        "insert into public.authors (display_name, slug, is_active)",
        f"values ({sql_text(data['author']['display_name'])}, {sql_text(data['author']['slug'])}, true)",
        "on conflict (slug) do update set display_name = excluded.display_name, is_active = true;",
        "",
        "insert into public.editions (title, slug, issue_number, subtitle, locality, issue_date, page_count, cover_image_path, cover_image_alt, editorial_credits, status, published_at)",
        "values (",
        f"  {sql_text(edition['title'])}, {sql_text(edition['slug'])}, {edition['issue_number']},",
        f"  {sql_text(edition['subtitle'])}, {sql_text(edition['locality'])}, {sql_text(edition['issue_date'])}::date, {edition['page_count']},",
        f"  {sql_text(edition['cover_image_path'])}, {sql_text(edition['cover_image_alt'])},",
        f"  {sql_text(json.dumps(edition['editorial_credits'], ensure_ascii=False))}::jsonb, 'published', now()",
        ")",
        "on conflict (slug) do update set",
        "  title = excluded.title, issue_number = excluded.issue_number, subtitle = excluded.subtitle,",
        "  locality = excluded.locality, issue_date = excluded.issue_date, page_count = excluded.page_count,",
        "  cover_image_path = excluded.cover_image_path, cover_image_alt = excluded.cover_image_alt,",
        "  editorial_credits = excluded.editorial_credits;",
        "",
        "with source (category_slug, title, slug, subtitle, excerpt, content, format, language, cover_image_path, cover_image_alt, page_start, page_end, display_order, is_featured) as (",
        "  values",
    ])
    article_values = []
    for article in data["articles"]:
        article_values.append("    (" + ", ".join([
            sql_text(article["category"]), sql_text(article["title"]), sql_text(article["slug"]),
            sql_text(article["subtitle"]), sql_text(article["excerpt"]),
            sql_text(json.dumps(article["content"], ensure_ascii=False)), sql_text(article["format"]),
            sql_text(article["language"]), sql_text(article["image"]), sql_text(article["image_alt"]),
            str(article["page_start"]), str(article["page_end"]), str(article["display_order"]),
            "true" if article["is_featured"] else "false",
        ]) + ")")
    sql.append(",\n".join(article_values))
    sql.extend([
        ")",
        "insert into public.articles (category_id, title, slug, subtitle, excerpt, content, format, language, cover_image_path, cover_image_alt, status, is_featured, published_at)",
        "select c.id, s.title, s.slug, s.subtitle, s.excerpt, s.content::jsonb, s.format, s.language, s.cover_image_path, s.cover_image_alt, 'published', s.is_featured, now()",
        "from source s join public.categories c on c.slug = s.category_slug",
        "on conflict (slug) do update set",
        "  category_id = excluded.category_id, title = excluded.title, subtitle = excluded.subtitle,",
        "  excerpt = excluded.excerpt, content = excluded.content, format = excluded.format, language = excluded.language,",
        "  cover_image_path = excluded.cover_image_path, cover_image_alt = excluded.cover_image_alt;",
        "",
        "insert into public.article_authors (article_id, author_id, author_order, contribution)",
        "select a.id, au.id, 0, 'Crédito colectivo de la edición'",
        "from public.articles a cross join public.authors au",
        f"where a.slug in ({', '.join(sql_text(a['slug']) for a in data['articles'])})",
        f"  and au.slug = {sql_text(data['author']['slug'])}",
        "on conflict (article_id, author_id) do update set author_order = excluded.author_order, contribution = excluded.contribution;",
        "",
        "insert into public.edition_articles (edition_id, article_id, page_start, page_end, display_order, is_cover_story)",
        "select e.id, a.id, s.page_start, s.page_end, s.display_order, s.is_cover_story",
        "from (values",
    ])
    sql.append(",\n".join(
        "  (" + ", ".join([
            sql_text(article["slug"]), str(article["page_start"]), str(article["page_end"]),
            str(article["display_order"]), "true" if article["is_featured"] else "false",
        ]) + ")"
        for article in data["articles"]
    ))
    sql.extend([
        ") as s(article_slug, page_start, page_end, display_order, is_cover_story)",
        "join public.editions e on e.slug = " + sql_text(edition["slug"]),
        "join public.articles a on a.slug = s.article_slug",
        "on conflict (edition_id, article_id) do update set",
        "  page_start = excluded.page_start, page_end = excluded.page_end,",
        "  display_order = excluded.display_order, is_cover_story = excluded.is_cover_story;",
        "",
        "insert into public.article_media (article_id, storage_path, alt_text, caption, display_order)",
        "select a.id, s.storage_path, s.alt_text, nullif(s.caption, ''), s.display_order",
        "from (values",
    ])
    media_values = []
    for article in data["articles"]:
        for display_order, item in enumerate(article["media"]):
            media_values.append("  (" + ", ".join([
                sql_text(article["slug"]), sql_text(item["path"]), sql_text(item["alt_text"]),
                sql_text(item["caption"]), str(display_order),
            ]) + ")")
    sql.append(",\n".join(media_values))
    sql.extend([
        ") as s(article_slug, storage_path, alt_text, caption, display_order)",
        "join public.articles a on a.slug = s.article_slug",
        "on conflict (article_id, display_order) do update set",
        "  storage_path = excluded.storage_path, alt_text = excluded.alt_text, caption = excluded.caption;",
        "",
        "commit;",
        "",
        f"-- A fresh import creates one edition and {len(data['articles'])} published articles.",
    ])
    return "\n".join(sql) + "\n"


def main() -> None:
    if not PDF_PATH.exists():
        raise FileNotFoundError(f"Source PDF not found: {PDF_PATH}")
    pdf = pymupdf.open(PDF_PATH)
    data = make_import(pdf)
    DATA_PATH.parent.mkdir(parents=True, exist_ok=True)
    SQL_PATH.parent.mkdir(parents=True, exist_ok=True)
    DATA_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    SQL_PATH.write_text(build_sql(data), encoding="utf-8")
    print(f"Prepared {len(data['articles'])} articles, {data['media_count']} images, and SQL import.")


if __name__ == "__main__":
    main()
