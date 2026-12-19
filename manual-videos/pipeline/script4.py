# Chapter 4 — Instrument Transformers. Style: an experienced engineer learning the topic from zero:
# start from the problem, build intuition with physics, then land on the guidebook's rules and numbers.
CHAPTERS = {4: "INSTRUMENT TRANSFORMERS"}
OUT_NAME = "DPG_Ch04_Instrument_Transformers"
TITLE = "Distribution Protection Guidebook - Chapter 4: Instrument Transformers"

SCENES = [
    dict(type="title4", ch=None, segs=[
        "Welcome back to the Distribution Protection Guidebook series.",
        "This episode: Chapter Four, Instrument Transformers, built up from first principles.",
    ]),
    dict(type="chapter", ch=4, num="04", title="Instrument Transformers", segs=["Let's begin."]),
    dict(type="problem", ch=4, tag="4.1", title="The Problem: Two Different Worlds", segs=[
        "Start with the problem. A feeder carries hundreds of amps, at eleven or thirty three kilovolts.",
        "But a relay is a small electronic device. It works with a few amps, and about a hundred and ten volts.",
        "So we need a translator in between: the instrument transformer.",
    ]),
    dict(type="it_functions", ch=4, tag="4.1", title="Three Jobs of an Instrument Transformer", segs=[
        "Instrument transformers do three jobs.",
        "They transform high primary currents and voltages down to values suitable for relays.",
        "They isolate the high voltage primary from the secondary circuits that people can touch.",
        "And they let relays and instruments be standardized to a rated current and voltage.",
    ]),
    dict(type="turns", ch=4, tag="Refresher", title="How Any Transformer Works", segs=[
        "Quick refresher. Current in the primary winding creates magnetic flux in the iron core.",
        "That flux links the secondary winding, and induces a voltage there.",
        "Voltage scales with the turns ratio. Current scales the opposite way: more secondary turns, less current.",
    ]),
    dict(type="equiv", ch=4, tag="Fig 4.1", title="The Real Transformer: Equivalent Circuit", segs=[
        "Real transformers aren't perfect. Here is the equivalent circuit, referred to the secondary.",
        "R p and L p are the primary winding's resistance and inductance. R s and L s are the secondary's.",
        "Z e is the magnetizing impedance. Some current is always spent magnetizing the core, and never reaches the burden. That is the root of CT error and saturation.",
    ]),
    dict(type="ct_series", ch=4, tag="4.2", title="The Current Transformer", segs=[
        "Now, the current transformer. A CT senses system current, and sends a proportional, much smaller current to the relay, at a standard rating.",
        "Notice the CT is in series with the main circuit. Its primary current is set by the load, not by the CT.",
        "In a ring CT, the conductor passes once through the core: a one turn primary. So eight hundred to five simply means a hundred and sixty secondary turns.",
    ]),
    dict(type="ct_open", ch=4, tag="Safety", title="Never Open-Circuit a CT Secondary", segs=[
        "A critical safety point. Because primary current is forced by the load, a CT secondary must never be left open.",
        "Normally, secondary current cancels the primary ampere turns. Open it, and everything goes into magnetizing the core. A dangerously high voltage appears across the terminals.",
        "So a CT must carry rated primary current for one minute with its secondary open. And where open circuit voltage would exceed three point five kilovolts, protection must be fitted at the secondary terminals.",
    ]),
    dict(type="ct_types", ch=4, tag="4.2", title="CT Construction and Location", segs=[
        "CTs are dry type, epoxy resin insulated, and tested to I E C sixty thousand forty four, part one.",
        "They sit on the circuit side of the breaker, except on busbar sectionalising and coupling equipment.",
        "Two types are common. The ring type, where the conductor passes through the window,",
        "and the wound type, which has its own primary winding.",
        "Secondary wiring is typically four square millimetres, colour coded.",
    ]),
    dict(type="knee", ch=4, tag="Fig 4.4", title="Saturation and the Knee Point", segs=[
        "To understand CT classes, we need one more idea: saturation.",
        "This is the excitation curve. At first, as secondary voltage rises, the core needs very little magnetizing current.",
        "At the knee point, the core starts to saturate: a ten percent rise in voltage needs a fifty percent rise in exciting current.",
        "Beyond it, the magnetizing branch swallows the current, and secondary current stops following the primary.",
    ]),
    dict(type="compare", ch=4, tag="Table 4.1", title="Metering CT vs Protection CT", segs=[
        "This explains metering versus protection CTs.",
        "A metering CT feeds meters. Accuracy is paramount in its normal range, up to a hundred and twenty percent. Beyond that, it saturates, and secondary current stops rising.",
        "A protection CT feeds relays. It must stay reliable during faults, right up to its accuracy limit current, many times full load.",
        "So metering CTs are specified by accuracy class, like zero point five. Protection CTs add an accuracy limit factor.",
    ]),
    dict(type="decode", ch=4, tag="Table 4.2", title="Decoding a Protection CT Rating", segs=[
        "Let's decode a typical protection CT rating: fifteen VA, five P twenty.",
        "Fifteen VA is the rated burden the CT can drive.",
        "Five is the composite error: five percent, at the accuracy limit current.",
        "P means protection class.",
        "And twenty is the accuracy limit factor. Accuracy holds up to twenty times rated current.",
        "At rated current, class five P allows one percent current error. Ten P allows three, and ten percent composite.",
        "For high impedance unit protection, class X CTs are used, with knee point voltage confirmed by calculation.",
    ]),
    dict(type="sizing", ch=4, tag="4.2.1", title="Sizing a CT: Worked Example", segs=[
        "How do we size a CT? From the primary equipment rating. Take a fifteen MVA, thirty three over eleven kV transformer.",
        "At thirty three kV: fifteen MVA over root three times thirty three kV is two hundred and sixty two amps. So, three hundred to five.",
        "At eleven kV: seven hundred and eighty seven amps. So, eight hundred to five.",
        "The rule: calculate full load current, then pick the next standard ratio above it.",
    ]),
    dict(type="leads", ch=4, tag="4.2.1", title="Check: How Long Can the CT Wiring Be?", segs=[
        "A practical check. A three hundred to five, ten P ten CT, rated fifteen VA, feeds a five amp relay of zero point zero two ohms.",
        "At rated current, the CT delivers fifteen VA over five amps: three volts.",
        "A factor of ten puts the knee point near thirty volts. That's our voltage budget.",
        "Overcurrent and earth fault relays need at least twenty times rated current: one hundred amps. Thirty volts over one hundred amps allows just zero point three ohms in the loop.",
        "Seven by zero point two nine cable is about five point seven ohms per kilometre. So the cable can be only about fifty metres.",
        "Fortunately, modern relays have very low burden, so this seldom becomes a problem, even with old CTs.",
    ]),
    dict(type="vt", ch=4, tag="4.3", title="The Voltage Transformer", segs=[
        "Now the voltage transformer. It steps down voltage for measurement, protection and control. TNB uses only electromagnetic VTs.",
        "Unlike a CT, a VT connects in parallel, across the system, like a small power transformer with a very light load.",
        "Three single phase units are star connected, neutral earthed. The ratio is system voltage over root three, to a hundred and ten over root three.",
        "They are cast resin, class zero point five, at least fifty VA per phase, and isolatable for testing, by links or withdrawal.",
    ]),
    dict(type="vt_uses", ch=4, tag="4.3", title="What VTs Are Used For", segs=[
        "What are VTs used for? Measurement and metering.",
        "Automatic voltage regulation.",
        "Directional overcurrent and earth fault protection, which needs voltage to tell fault direction.",
        "Automatic transfer schemes.",
        "Reverse power relays, in renewable energy interconnection.",
        "And under and over voltage protection, though not widely used in distribution.",
    ]),
    dict(type="vt_share", ch=4, tag="Key note", title="Sharing a VT Between Protection and Metering", segs=[
        "A VT may be shared between protection and metering, with separate fusing, if the shared burden is ten VA or less.",
        "Above ten VA, use a hundred VA VT.",
    ]),
    dict(type="vt_fuse", ch=4, tag="4.3", title="VT Fusing: What Blows, and What Doesn't", segs=[
        "Finally, VT fusing. Each VT has a primary fuse, normally rated three point one five amps.",
        "A fault inside the VT, in its winding or secondary bushing, blows the fuse and isolates the VT. The system does not trip.",
        "But a secondary circuit fault won't blow it. Reflected to the primary, the current is about a hundred times smaller.",
        "So an MCB protects the secondary side. But MCBs are prone to tampering and nuisance tripping, causing incorrect energy readings at the meter.",
    ]),
    dict(type="recap4", ch=None, tag="Summary", title="Key Takeaways", segs=[
        "Let's recap.",
        "Instrument transformers scale down, isolate, and standardize.",
        "A CT is a series device. Never open its secondary.",
        "Five P twenty means five percent error, at twenty times rated current.",
        "VTs are parallel devices: star connected, a hundred and ten volts, fused at three point one five amps.",
    ]),
    dict(type="end4", ch=None, segs=[
        "Next episode: Chapter Five, the DC System. Thanks for watching.",
    ]),
]

SAY = [
    ("TNB", "T N B"), ("CTs", "C Tees"), ("VTs", "V Tees"), ("CT ", "C T "), ("CT.", "C T."), ("CT,", "C T,"),
    ("VT ", "V T "), ("VT.", "V T."), ("VT,", "V T,"), ("MCBs", "M C Bees"), ("MCB", "M C B"),
    ("fifteen VA", "fifteen V A"), ("ten VA", "ten V A"), ("hundred VA", "hundred V A"), ("fifty VA", "fifty V A"),
    ("zero point five VA", "zero point five V A"), ("MVA", "M V A"), ("kV", "kilovolt"),
    ("five P twenty", "five pee twenty"), ("ten P ten", "ten pee ten"), ("five P", "five pee"), ("ten P", "ten pee"),
    ("P means", "Pee means"), ("class X", "class ex"),
]


def say(text):
    for a, b in SAY:
        text = text.replace(a, b)
    return text
