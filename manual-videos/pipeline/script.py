# Narration + scene plan for Chapters 2 & 3 of the Distribution Protection Guidebook.
# Each scene: type, chapter tag, and narration segments. Visual element i is revealed
# when segment i starts, so picture and voice stay in sync.

SCENES = [
    dict(type="title", ch=None, segs=[
        "Welcome to the Distribution Protection Guidebook video series.",
        "In this episode, we cover Chapter Two, Principles of Protection System,",
        "and Chapter Three, Protection Relays.",
    ]),

    # ---------------- CHAPTER 2 ----------------
    dict(type="chapter", ch=2, num="02", title="Principles of Protection System", segs=[
        "Let's begin with Chapter Two.",
    ]),
    dict(type="flow", ch=2, tag="2.1", title="What is a Protection System?", segs=[
        "A protection system is the branch of power engineering concerned with the design and operation of primary equipment.",
        "It detects abnormal power system conditions,",
        "rapidly removes and selectively isolates them from service,",
        "and returns the affected system to its normal state.",
    ]),
    dict(type="functions", ch=2, tag="2.1", title="Three Main Functions", segs=[
        "A protection system has three main functions.",
        "First, to safeguard the entire system and maintain continuity of supply.",
        "Second, to minimize damage and repair costs where it senses a fault.",
        "And third, to ensure the safety of personnel.",
    ]),
    dict(type="requirements", ch=2, tag="2.1", title="Six Requirements of a Protection System", segs=[
        "To achieve this, a protection system must satisfy six requirements.",
        "Selective. Disconnection is restricted to the minimum necessary to isolate the fault.",
        "Sensitive. It must be sensitive enough to operate under minimum fault conditions.",
        "Stable. It must remain inoperative under specified conditions, such as transmission system disturbances or through faults.",
        "Speed. It must operate fast to clear the fault, minimizing damage to components.",
        "Simple. It should use minimal hardware and software logic to perform its function.",
        "And economical. Its cost should match the intended function and the power system risk assessment.",
    ]),
    dict(type="fig21", ch=2, tag="Fig 2.1", title="The Fault Isolation System", segs=[
        "A fault isolation system is made up of four components.",
        "The current transformer and voltage transformer, which are part of the switchgear and feed measurements to the relay.",
        "The protection relay.",
        "The circuit breaker, the primary equipment that actually isolates the fault.",
        "And the DC system.",
        "Under fault conditions, the protection relay receives and analyses this information, and closes its contacts.",
        "This energizes the trip coil inside the circuit breaker, which operates its opening mechanism and isolates the faulty circuit from the power system.",
    ]),
    dict(type="keynote_dc", ch=2, tag="Key note", title="Why a DC Supply?", segs=[
        "An important note.",
        "A protection system requires an uninterrupted and independent power source.",
        "DC supply is preferred over AC supply, because of its reliability and its immunity to disturbances and surges.",
        "The DC system powers up both the protection relays and the circuit breaker auxiliaries.",
    ]),

    # ---------------- CHAPTER 3 ----------------
    dict(type="chapter", ch=3, num="03", title="Protection Relays", segs=[
        "Now, Chapter Three. Protection Relays.",
    ]),
    dict(type="relay_def", ch=3, tag="3.1 – 3.2", title="What Does a Protection Relay Do?", segs=[
        "Protection relays detect and respond to faults, and initiate control actions, so that power interruption is minimal and damage to primary equipment is minimized.",
        "A relay monitors power system parameters, such as current, voltage, and frequency.",
        "If a measured input goes outside its preset range, the relay triggers an alarm, or initiates a trip signal to the circuit breaker.",
        "Relays respond to abnormal conditions such as short circuit, open circuit, overloading, and reverse power flow.",
    ]),
    dict(type="scheme", ch=3, tag="3.1", title="Relays Make Up a Protection Scheme", segs=[
        "On its own, a relay is not enough. It is connected to current and voltage transformers, time delay relays, auxiliary relays, DC secondary circuits, trip circuits, auxiliary wiring, fascia, and tripping relays. Together, these make up a protection scheme.",
    ]),
    dict(type="types", ch=3, tag="3.2", title="Four Types of Relays in the TNB Distribution System", segs=[
        "Four types of relays are used in the TNB distribution system.",
        "Electromechanical relays.",
        "Electronic, or static relays.",
        "Numerical relays.",
        "And Intelligent Electronic Devices, or IEDs, which combine protection and control functions.",
    ]),
    dict(type="burden", ch=3, tag="3.2", title="Typical Relay Burden", segs=[
        "Each relay type places a different burden on its supply. Typical values are:",
        "five VA for electromechanical relays,",
        "two VA for static relays,",
        "and only zero point five VA for numerical relays.",
    ]),
    dict(type="burden_note", ch=3, tag="Key note", title="Burden and Relay Settings", segs=[
        "Take note: how burden affects settings depends on relay technology.",
        "For electromechanical relays, the earth fault element is generally similar to the phase elements, with similar VA consumption at setting. But because of its lower setting, it imposes a far higher burden at nominal, or rated, current.",
        "For static, digital, or numerical relays, check that the variation of input burden with current is sufficiently small. Otherwise, substantial errors may occur, and the setting procedure must follow that of electromechanical relays.",
    ]),
    dict(type="em", ch=3, tag="3.2.1", title="Electromechanical Relays", segs=[
        "Electromechanical relays are constructed with electrical, magnetic, and mechanical components, with an operating coil and various contacts.",
        "They are very robust and reliable.",
        "But they have limitations. First, demagnetizing problems due to aging.",
        "Second, limited functionality compared to numerical relays.",
        "Shown here are two examples in TNB Distribution Division: an overcurrent and earth fault relay, and a standby earth fault relay.",
    ]),
    dict(type="fig31", ch=3, tag="Fig 3.1", title="Inside an Electromechanical Relay", segs=[
        "Let's look at the main components.",
        "Current flowing through the coils on the upper and lower poles produces torque on the metal disk.",
        "A spring provides the restraining force, normally holding the disk at rest against a mechanical stop.",
        "The pickup point is adjusted by selecting the current tap.",
        "And the time dial sets the stop position of the disk, and therefore the travel distance between the moving and fixed contacts.",
    ]),
    dict(type="static", ch=3, tag="3.2.2", title="Electronic / Static Relays", segs=[
        "Static relays, with no or few moving parts, became practical with the introduction of the transistor.",
        "They offer higher sensitivity than electromechanical relays, because the power to operate the output contacts comes from a separate supply, not from the signal circuits.",
        "They eliminate or reduce contact bounce.",
        "They provide fast operation, and low maintenance.",
        "And they can provide multifunctional protection characteristics.",
    ]),
    dict(type="numerical", ch=3, tag="3.2.3", title="Numerical Relays", segs=[
        "Numerical relays are microprocessor based, and are the latest relays on the market. They offer many more features.",
        "Multiple protection functions, such as overcurrent and earth fault, standby earth fault, and auto reclose.",
        "Local and remote relay setting and configuration.",
        "Event recording, stored in non-volatile memory.",
        "Protection group settings, with password protection to prevent unauthorized access.",
        "Fault disturbance waveforms, or oscillographs, for easier fault analysis.",
        "Trip circuit supervision, for early detection of a faulty trip circuit.",
        "Self supervision, or internal relay fail, for early detection of relay failure.",
        "Circuit breaker failure, to raise an alarm or trip the upstream breaker.",
        "And auto reclose, for overhead line feeders.",
    ]),
    dict(type="num_examples", ch=3, tag="3.2.3", title="Numerical Relays in TNB Distribution Division", segs=[
        "Examples used in TNB Distribution Division include a transformer bias differential relay,",
        "and an overcurrent earth fault relay.",
    ]),
    dict(type="tool", ch=3, tag="3.2.4", title="Relay Interrogation Tool", segs=[
        "Finally, the relay interrogation tool is used to configure numerical relays, and to extract data for analysis.",
        "It consists of software, and a communication cable.",
        "Examples of relay software are DIGSI for Siemens, Studio for Schneider, ReyDisp for Reyrolle, and AcSELerator for SEL relays.",
    ]),
    dict(type="recap", ch=None, tag="Summary", title="Key Takeaways", segs=[
        "Let's recap.",
        "A protection system safeguards supply, minimizes damage, and keeps personnel safe.",
        "It must be selective, sensitive, stable, fast, simple, and economical.",
        "The fault isolation system combines the relay, CTs and VTs, the circuit breaker, and a reliable DC supply.",
        "Relays have evolved from electromechanical, to static, to numerical relays and IEDs, with lower burden and far more features.",
    ]),
    dict(type="end", ch=None, segs=[
        "In the next episode, we'll look at Chapter Four, Instrument Transformers. Thank you for watching.",
    ]),
]

# Spoken-form fixes for the voice (subtitles keep the written form).
SAY = [
    ("TNB", "T N B"), ("IEDs", "I E Dees"), ("CTs", "C Tees"), ("VTs", "V Tees"),
    ("five VA", "five V A"), ("two VA", "two V A"), ("point five VA", "point five V A"),
    ("VA consumption", "V A consumption"), ("DC ", "D C "), ("AC ", "A C "),
    ("DIGSI", "Digsee"), ("ReyDisp", "Ray Disp"), ("AcSELerator", "Accelerator"), ("SEL relays", "S E L relays"),
    ("oscillographs", "oscillo-graphs"),
]

def say(text):
    for a, b in SAY:
        text = text.replace(a, b)
    return text
