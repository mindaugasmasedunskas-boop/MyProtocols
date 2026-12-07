// Login slip for a new or reset account: print it (with a QR code that opens
// the app) or copy the details for a messenger. The temporary password lives
// only on this screen; it is never stored and disappears when the slip is
// closed or the list is redrawn. The QR code holds only the app address.

const LOGIN_SLIP_URL = "https://mindaugasmasedunskas-boop.github.io/MyProtocols/";

function showLoginSlip(details) {
    const body = document.getElementById("staffBody");
    if (!body) return;
    document.getElementById("loginSlipBox")?.remove?.();

    const box = document.createElement("div");
    box.className = "suggestion-box login-slip-box";
    box.setAttribute("id", "loginSlipBox");

    const slip = document.createElement("div");
    slip.className = "login-slip";
    slip.setAttribute("id", "loginSlip");
    appendText(slip, "h3", "", "MyProtocols – prisijungimo duomenys");
    const grid = document.createElement("div");
    grid.className = "login-slip-grid";
    const text = document.createElement("div");
    const line = (label, value, id) => {
        const row = document.createElement("div");
        row.className = "login-slip-row";
        appendText(row, "span", "login-slip-label", label);
        const strong = appendText(row, "strong", "", value);
        if (id) strong.setAttribute("id", id);
        text.append(row);
    };
    line("Darbuotojas", details.fullName || "");
    line("Programos adresas", LOGIN_SLIP_URL);
    line("Prisijungimo vardas", details.username || "", "loginSlipUser");
    line("Laikinas slaptažodis", details.password || "", "loginSlipPassword");
    const steps = document.createElement("ol");
    steps.className = "login-slip-steps";
    for (const step of [
        "Atidarykite programos adresą arba nuskenuokite QR kodą.",
        "Spauskite „Prisijungti“ ir įveskite prisijungimo vardą bei laikiną slaptažodį.",
        "Programa paprašys susikurti savo slaptažodį (bent 8 simboliai).",
        "Šį lapelį po to sunaikinkite."
    ]) appendText(steps, "li", "", step);
    text.append(steps);
    const qr = document.createElement("div");
    qr.className = "login-slip-qr";
    qr.setAttribute("id", "loginSlipQr");
    grid.append(text, qr);
    slip.append(grid);
    box.append(slip);

    const tools = document.createElement("div");
    tools.className = "login-slip-tools";
    const message = document.createElement("div");
    message.className = "message";
    message.setAttribute("id", "loginSlipMessage");
    const tool = (label, handler, primary) => {
        const button = document.createElement("button");
        if (primary) button.className = "primary";
        button.textContent = label;
        button.addEventListener("click", handler);
        tools.append(button);
    };
    tool("Spausdinti lapelį", printLoginSlip, true);
    tool("Kopijuoti adresą ir vardą", () => copySlipText(
        `MyProtocols: ${LOGIN_SLIP_URL}\nPrisijungimo vardas: ${details.username}\nLaikiną slaptažodį atsiųsiu atskirai.`,
        message, "Adresas ir vardas nukopijuoti."));
    tool("Kopijuoti slaptažodį", () => copySlipText(details.password || "", message, "Slaptažodis nukopijuotas."));
    tool("Uždaryti", () => box.remove?.());
    box.append(tools, message);
    appendText(box, "p", "cal-muted login-slip-tip",
        "Saugiausia lapelį įteikti asmeniškai. Jei siunčiate per žinutes: adresą ir vardą siųskite vienoje žinutėje, " +
        "slaptažodį – atskiroje (geriausia kitu kanalu, pvz., SMS). Įsitikinkite, kad rašote tam pačiam žmogui. " +
        "Laikinas slaptažodis tinka tik pirmam prisijungimui – po jo darbuotojas susikuria savo.");

    body.prepend?.(box) ?? body.append(box);
    if (typeof QRCode === "function") {
        try {
            new QRCode(qr, { text: LOGIN_SLIP_URL, width: 140, height: 140, correctLevel: QRCode.CorrectLevel?.M });
        } catch {
            // The address is printed anyway; the QR code is only a shortcut.
        }
    }
}

async function copySlipText(value, message, done) {
    try {
        await navigator.clipboard.writeText(value);
        message.textContent = done;
    } catch {
        message.textContent = "Nepavyko nukopijuoti. Pažymėkite tekstą ir nukopijuokite ranka.";
    }
}

function printLoginSlip() {
    const body = document.body;
    body?.classList?.add("print-slip");
    const cleanup = () => {
        body?.classList?.remove("print-slip");
        window.removeEventListener?.("afterprint", cleanup);
    };
    window.addEventListener?.("afterprint", cleanup);
    window.print?.();
}
