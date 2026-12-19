"""The clicks of this guide, in the real app."""
READY = "main tbody tr a"
WORDS = {
    "en": [("in Shopify", "in your store"), ("Shopify changes at once", "Your store changes at once")],
    "lv": [
        ("izveidots Shopify", "izveidots jūsu veikalā"),
        ("tiešsaistē Shopify", "tiešsaistē jūsu veikalā"),
        ("Atvērt Shopify", "Atvērt jūsu veikalu"),
        ("Shopify izmaiņas notiek uzreiz", "Izmaiņas jūsu veikalā notiek uzreiz"),
    ],
}
SEARCH = "main input >> nth=1"
FOUND = "main input >> nth=1 >> xpath=../following-sibling::ul"
FORM = "main .max-w-152 > div >> nth=1"
NEXT = {"at": "main .max-w-152 > .border-t button >> nth=-1", "near": "main .max-w-152 > .border-t"}
TITLE = "main h1"
EXTRA = {"en": "main button[aria-label='Extra languages']", "lv": "main button[aria-label='Papildu valodas']"}
MENU = "[role=menu]"
DLG = "[role=dialog], [role=alertdialog]"


def country(typed, name):
    row = {lang: f"main li:has(span:text-is('{n}'))" for lang, n in name.items()}
    return [
        {"at": SEARCH, "type": typed, "then": FOUND},
        {"at": {lang: f"{r} button" for lang, r in row.items()}, "near": row},
    ]


STEPS = [
    [{"at": "main a[href$='/localise/new']", "then": TITLE, "wait": 1200}],
    [
        {"at": "#new-market-name", "type": {"en": "Benelux", "lv": "Benelux"}},
        *country({"en": "Nether", "lv": "Nīder"}, {"en": "Netherlands", "lv": "Nīderlande"}),
        *country({"en": "Belg", "lv": "Beļģ"}, {"en": "Belgium", "lv": "Beļģija"}),
        *country({"en": "Luxem", "lv": "Luksem"}, {"en": "Luxembourg", "lv": "Luksemburga"}),
        NEXT,
    ],
    [
        {"at": EXTRA, "then": f"{MENU} input"},
        {"at": f"{MENU} input", "type": {"en": "Engl", "lv": "Angļ"}, "then": "[role=menuitemcheckbox]"},
        {"at": "[role=menuitemcheckbox]"},
        {"at": EXTRA},
        NEXT,
    ],
    [{"at": "main button:has-text('%') >> nth=0", "near": FORM}, {"at": "main [role=switch]", "near": FORM}, NEXT],
    [{"at": "main [role=checkbox] >> nth=2", "near": FORM}, NEXT],
    [{"at": "main [role=checkbox] >> nth=0", "near": FORM}, {"at": "main [role=checkbox] >> nth=1", "near": FORM}, {**NEXT, "then": TITLE, "wait": 3500}],
    [{"at": "main button:has(svg.lucide-earth)", "wait": 900}, {"at": f"{DLG} >> button >> nth=-1", "near": DLG, "then": TITLE, "wait": 3500}],
]
