"use strict";

/* =========================================================
   1. GRUNDLÄGGANDE HJÄLPFUNKTIONER
   ========================================================= */

/**
 * Kortkommando för att hämta ett HTML-element med dess id.
 *
 * Exempel:
 * $("problem") motsvarar document.getElementById("problem").
 */
const $ = id => document.getElementById(id);

/**
 * Beräknar största gemensamma delaren (SGD)
 * med Euklides algoritm.
 *
 * Används för att förkorta bråk.
 */
const gcd = (a, b) =>
    b ? gcd(b, a % b) : Math.abs(a);

/**
 * Skapar ett rationellt tal på formen n/d.
 *
 * Bråket förkortas automatiskt.
 * Nämnaren hålls positiv.
 *
 * Exempel:
 * rat(6, 8) ger {n: 3, d: 4}.
 */
function rat(n, d = 1) {

    if (d < 0) {
        n = -n;
        d = -d;
    }

    if (!d) {
        throw Error("Nollnämnare");
    }

    const g = gcd(Math.abs(n), d) || 1;

    return {
        n: n / g,
        d: d / g
    };
}

/* Räkneoperationer med rationella tal. */

// Addition av två bråk.
const add = (a, b) =>
    rat(a.n * b.d + b.n * a.d, a.d * b.d);

// Subtraktion av två bråk.
const sub = (a, b) =>
    rat(a.n * b.d - b.n * a.d, a.d * b.d);

// Multiplikation av två bråk.
const mul = (a, b) =>
    rat(a.n * b.n, a.d * b.d);

// Division av två bråk.
const div = (a, b) =>
    rat(a.n * b.d, a.d * b.n);

// Byter tecken på ett rationellt tal.
const neg = a => rat(-a.n, a.d);

// Kontrollerar om två rationella tal är lika.
const eq = (a, b) =>
    a.n === b.n && a.d === b.d;

// Ett rationellt nollvärde.
const z = rat(0);

/**
 * Slumpar ett heltal mellan lo och hi.
 * Båda gränserna inkluderas.
 */
const R = (lo, hi) =>
    lo + Math.floor(Math.random() * (hi - lo + 1));

/**
 * Väljer ett slumpmässigt element ur en array.
 */
const pick = a => a[R(0, a.length - 1)];


/* =========================================================
   2. TALGENERERING OCH MATEMATISK FORMATERING
   ========================================================= */

/**
 * Skapar ett slumpmässigt rationellt tal.
 *
 * Nivå 1: icke-negativa heltal.
 * Nivå 2: heltal, inklusive negativa.
 * Nivå 3: rationella tal med nämnare 1–9.
 * Nivå 4–5: rationella tal med nämnare 1–24.
 *
 * nonzero = true betyder att talet inte får vara noll.
 *
 * Observera att potenslagarna har en separat
 * nivåindelning i makePower().
 */
function value(level, nonzero = false) {

    let a;

    do {

        let d =
            level <= 2
                ? 1
                : level === 3
                    ? R(1, 9)
                    : R(1, 24);

        let n = R(
            level === 1 ? 0 : -12,
            12
        );

        a = rat(n, d);

    } while (nonzero && a.n === 0);

    return a;
}

/**
 * Omvandlar ett rationellt tal till LaTeX.
 *
 * Heltal skrivs utan bråkstreck.
 * Övriga tal skrivs med \frac.
 */
function fmt(a) {

    return a.d === 1
        ? String(a.n)
        : `\\frac{${a.n}}{${a.d}}`;
}

/**
 * Formaterar negativa tal med parenteser.
 *
 * \left och \right gör att parenteserna
 * anpassas efter bråkets höjd.
 */
function signed(a) {

    return a.n < 0
        ? `\\left(${fmt(a)}\\right)`
        : fmt(a);
}

/**
 * Skapar ett andragradspolynom på formen
 *
 * ax² + bx + c = 0
 *
 * Funktionen:
 * - tar bort termer med koefficienten 0
 * - hanterar positiva och negativa tecken
 * - utelämnar koefficienten 1 framför x
 * - formaterar rationella koefficienter
 */
function polynomial(a, b, c) {

    /**
     * Formaterar en enskild term.
     *
     * variable kan vara:
     * "x^2", "x" eller "".
     *
     * first anger om termen är den första
     * termen i polynomet.
     */
    function term(coefficient, variable, first = false) {

        // Nolltermer ska inte visas.
        if (coefficient.n === 0) {
            return "";
        }

        const negative = coefficient.n < 0;

        // Använd koefficientens absolutbelopp.
        const absCoefficient = rat(
            Math.abs(coefficient.n),
            coefficient.d
        );

        // Skriv x i stället för 1x.
        const number =
            variable &&
            absCoefficient.n === absCoefficient.d
                ? ""
                : fmt(absCoefficient);

        // Anpassa parenteser kring bråk.
        const formattedNumber =
            number &&
            absCoefficient.d !== 1 &&
            variable
                ? `\\left(${number}\\right)`
                : number;

        // Bestäm vilket tecken termen ska ha.
        const sign = negative
            ? "-"
            : first
                ? ""
                : "+";

        return sign + formattedNumber + variable;
    }

    // Bygg polynomet term för term.
    const result =
        term(a, "x^2", true) +
        term(b, "x") +
        term(c, "");

    return (result || "0") + "=0";
}


/* =========================================================
   3. POTENSLAGAR
   ========================================================= */

/**
 * Genererar uppgifter inom potenslagar.
 *
 * Nivå 1: heltalsexponenter.
 * Nivå 2: rationella exponenter.
 * Nivå 3: två obekanta exponenter.
 * Nivå 4: rationella baser.
 * Nivå 5: olika baser som kan skrivas
 *         som potenser av samma grundbas.
 *
 * Varje uppgift returneras som ett objekt:
 *
 * {
 *     name: område,
 *     q: uppgift i LaTeX,
 *     answer: facit i LaTeX,
 *     explain: förklaring
 * }
 */
function makePower(level) {

    /**
     * Formaterar en exponent som heltal eller bråk.
     */
    function exponent(n, d = 1) {

        const r = rat(n, d);

        return r.d === 1
            ? String(r.n)
            : `\\frac{${r.n}}{${r.d}}`;
    }

    /**
     * Slumpar en exponent.
     *
     * rational = false: heltal.
     * rational = true: rationellt tal.
     */
    function randomExponent(rational = false) {

        const n = R(-8, 8);
        const d = rational ? R(1, 9) : 1;

        return rat(n, d);
    }

    /**
     * Addition av två rationella exponenter.
     */
    function addExp(a, b) {

        return rat(
            a.n * b.d + b.n * a.d,
            a.d * b.d
        );
    }

    /**
     * Subtraktion av två rationella exponenter.
     */
    function subExp(a, b) {

        return rat(
            a.n * b.d - b.n * a.d,
            a.d * b.d
        );
    }

    /**
     * Multiplikation av två rationella exponenter.
     */
    function mulExp(a, b) {

        return rat(
            a.n * b.n,
            a.d * b.d
        );
    }

    /**
     * Formaterar ett rationellt exponentvärde.
     */
    function exp(r) {
        return exponent(r.n, r.d);
    }


    /* -----------------------------------------------------
       NIVÅ 3: TVÅ OBEKANTA EXPONENTER
       ----------------------------------------------------- */

    if (level === 3) {

        // Välj två olika primtal.
        const primes = [2, 3, 5, 7];

        const p = pick(primes);

        const q = pick(
            primes.filter(prime => prime !== p)
        );

        // Bygg en sammansatt bas p^u * q^v.
        const u = R(1, 3);
        const v = R(1, 3);

        const combinedBase =
            (p ** u) * (q ** v);

        // Känd exponent för den sammansatta basen.
        const a = R(-4, 5);

        // Extra känd exponent i vissa uppgiftstyper.
        const extra = R(-3, 3);

        // Fyra olika strukturer kan slumpas.
        const type = R(1, 4);

        let question;
        let x;
        let y;

        if (type === 1) {

            // (p^u q^v)^a * q^x = p^y
            // q-exponenterna måste summera till 0.
            x = -v * a;
            y = u * a;

            question =
                `${combinedBase}^{${a}}` +
                `\\cdot${q}^{x}=${p}^{y}`;

        } else if (type === 2) {

            // (p^u q^v)^a * p^x = q^y
            // p-exponenterna måste summera till 0.
            x = -u * a;
            y = v * a;

            question =
                `${combinedBase}^{${a}}` +
                `\\cdot${p}^{x}=${q}^{y}`;

        } else if (type === 3) {

            // (p^u q^v)^a * p^x = q^y * p^extra
            // Jämför exponenterna för p och q.
            x = extra - u * a;
            y = v * a;

            question =
                `${combinedBase}^{${a}}` +
                `\\cdot${p}^{x}=` +
                `${q}^{y}\\cdot${p}^{${extra}}`;

        } else {

            // (p^u q^v)^a * q^x = p^y * q^extra
            // Jämför exponenterna för p och q.
            x = extra - v * a;
            y = u * a;

            question =
                `${combinedBase}^{${a}}` +
                `\\cdot${q}^{x}=` +
                `${p}^{y}\\cdot${q}^{${extra}}`;
        }

        return {
            name: "Potenslagar – två obekanta",

            q: question,

            answer:
                `\\begin{cases}` +
                `x=${x}\\\\` +
                `y=${y}` +
                `\\end{cases}`,

            explain:
                `Primtalsfaktorisera ${combinedBase} ` +
                `som ${p}^{${u}}\\cdot${q}^{${v}}. ` +
                `Jämför sedan exponenterna för ` +
                `${p} och ${q} var för sig.`
        };
    }


    /* -----------------------------------------------------
       NIVÅ 5: OLIKA BASER
       ----------------------------------------------------- */

    if (level === 5) {

        // Välj ett primtal som gemensam grundbas.
        const base = pick([2, 3, 5]);

        // De tre baserna blir base^1, base^2 och base^3.
        // Ordningen ska slumpas.
        const powers = [1, 2, 3];

        // Fisher-Yates-blandning.
        for (let i = powers.length - 1; i > 0; i--) {

            const j = R(0, i);

            [powers[i], powers[j]] =
                [powers[j], powers[i]];
        }

        const [p1, p2, p3] = powers;

        const base1 = base ** p1;
        const base2 = base ** p2;
        const base3 = base ** p3;

        // Välj först ett önskat heltalssvar x.
        const x = R(-6, 6);

        // Slumpa en av de kända exponenterna.
        const b = R(-6, 6);

        // Potensekvationen är:
        // p1*a + p2*b = p3*x.
        //
        // Lös ut a.
        const numerator =
            p3 * x - p2 * b;

        // Säkerställ att a blir ett heltal.
        // Annars genereras en ny uppgift.
        if (numerator % p1 !== 0) {
            return makePower(level);
        }

        const a = numerator / p1;

        return {
            name: "Potenslagar – olika baser",

            q:
                `${base1}^{${a}}\\cdot` +
                `${base2}^{${b}}=` +
                `${base3}^{x}`,

            answer: `x=${x}`,

            explain:
                `Skriv om alla baser som potenser ` +
                `av ${base}. Då får vi ` +
                `${p1}\\cdot(${a})+` +
                `${p2}\\cdot(${b})=${p3}x.`
        };
    }


    /* -----------------------------------------------------
       NIVÅ 1, 2 OCH 4
       ----------------------------------------------------- */

    // Nivå 2 och 4 använder rationella exponenter.
    const rational =
        level === 2 || level === 4;

    let baseLatex;

    if (level === 4) {

        // Skapa en rationell bas.
        const numerator = R(1, 8);
        const denominator = R(2, 9);

        const r = rat(numerator, denominator);

        baseLatex =
            `\\left(\\frac{${r.n}}{${r.d}}\\right)`;

    } else {

        // Nivå 1 och 2 använder heltalsbaser.
        baseLatex = String(R(2, 9));
    }

    const a = randomExponent(rational);
    const b = randomExponent(rational);

    // Slumpa vilken potenslag som ska tränas.
    const operation = pick([
        "multiplication",
        "division",
        "power"
    ]);

    let q;
    let result;
    let explain;

    if (operation === "multiplication") {

        // a^m * a^n = a^(m+n)
        result = addExp(a, b);

        q =
            `${baseLatex}^{${exp(a)}}\\cdot` +
            `${baseLatex}^{${exp(b)}}=` +
            `${baseLatex}^{x}`;

        explain =
            "Vid multiplikation med samma bas " +
            "adderas exponenterna.";

    } else if (operation === "division") {

        // a^m / a^n = a^(m-n)
        result = subExp(a, b);

        q =
            `\\frac{${baseLatex}^{${exp(a)}}}` +
            `{${baseLatex}^{${exp(b)}}}=` +
            `${baseLatex}^{x}`;

        explain =
            "Vid division med samma bas " +
            "subtraheras exponenterna.";

    } else {

        // (a^m)^n = a^(m*n)
        result = mulExp(a, b);

        q =
            `\\left(${baseLatex}^{${exp(a)}}\\right)` +
            `^{${exp(b)}}=` +
            `${baseLatex}^{x}`;

        explain =
            "När en potens upphöjs till en potens " +
            "multipliceras exponenterna.";
    }

    return {
        name: "Potenslagar – nivå " + level,
        q: q,
        answer: `x=${exp(result)}`,
        explain: explain
    };
}


/* =========================================================
   4. ANDRAGRADSEKVATIONER
   ========================================================= */

/**
 * Genererar andragradsekvationer.
 *
 * Ekvationen konstrueras från önskade rötter
 * så att svarets taltyp kan styras av nivån.
 *
 * Möjliga fall:
 * - två reella rötter
 * - dubbelrot
 * - inga reella rötter
 */
 
 /**
 * Skapar en stegvis lösning till ax² + bx + c = 0.
 *
 * Väljer metod i följande ordning:
 * 1. b = 0: kvadratrot
 * 2. c = 0: nollproduktmetoden
 * 3. Enkel faktorisering
 * 4. pq-formeln
 *
 * Om a != 1 normaliseras ekvationen först,
 * utom när en enklare specialmetod används.
 */
function explainQuadratic(a, b, c, roots = null) {

    const zero = rat(0);
    const one = rat(1);

    const steps = [];

    // Skapa matematik som MathJax kan rendera.
    const math = expression =>
        `\\(${expression}\\)`;

    // Formatera negativa tal inom parenteser.
    const par = value =>
        value.n < 0
            ? `\\left(${fmt(value)}\\right)`
            : fmt(value);

    // Visa den ursprungliga ekvationen.
    steps.push(
        `Utgå från ${math(polynomial(a, b, c))}.`
    );

    /* =========================================
       FALL 1: b = 0
       ========================================= */

    if (eq(b, zero)) {

        // ax² + c = 0
        // x² = -c/a
        const xSquared = div(neg(c), a);

        steps.push(
            "Isolera kvadrattermen."
        );

        steps.push(
            math(`x^2=${fmt(xSquared)}`)
        );

        if (xSquared.n < 0) {

            steps.push(
                "Högerledet är negativt. " +
                "Ett reellt tal i kvadrat kan inte " +
                "vara negativt."
            );

            steps.push(
                "**Ingen reell lösning.**"
            );

        } else if (xSquared.n === 0) {

            steps.push(
                "Dra roten ur båda leden."
            );

            steps.push(math("x=0"));

        } else {

            steps.push(
                "Dra roten ur båda leden. " +
                "Kom ihåg både positiv och negativ rot."
            );

            steps.push(
                math(
                    `x=\\pm\\sqrt{${fmt(xSquared)}}`
                )
            );
        }

        return steps.join("\n\n");
    }

    /* =========================================
       FALL 2: c = 0
       ========================================= */

    if (eq(c, zero)) {

        // ax² + bx = 0
        // x(ax+b) = 0
        steps.push(
            "Bryt ut den gemensamma faktorn x."
        );

        steps.push(
            math(
                `x\\left(${fmt(a)}x` +
                `${b.n < 0 ? "" : "+"}` +
                `${fmt(b)}\\right)=0`
            )
        );

        steps.push(
            "Använd nollproduktmetoden. " +
            "Minst en faktor måste vara noll."
        );

        steps.push(
            math(
                `x=0\\quad\\text{eller}\\quad` +
                `${fmt(a)}x` +
                `${b.n < 0 ? "" : "+"}` +
                `${fmt(b)}=0`
            )
        );

        const otherRoot = div(neg(b), a);

        steps.push(
            math(
                `x=0\\qquad\\text{eller}\\qquad` +
                `x=${fmt(otherRoot)}`
            )
        );

        return steps.join("\n\n");
    }

    /* =========================================
       NORMALISERING: a != 1
       ========================================= */

    const p = div(b, a);
    const q = div(c, a);

    if (!eq(a, one)) {

        steps.push(
            `Dividera hela ekvationen med ${math(fmt(a))}.`
        );

        steps.push(
            math(
                polynomial(one, p, q)
            )
        );
    }

    /* =========================================
       FALL 3: ENKEL FAKTORISERING
       ========================================= */

    // Faktorisera bara när rötterna är små heltal.
    const simpleRoots =
        roots &&
        roots.length === 2 &&
        roots.every(root =>
            root.d === 1 &&
            Math.abs(root.n) <= 10
        );

    if (simpleRoots) {

        const [r, s] = roots;

        steps.push(
            "Sök två tal vars summa är " +
            math(fmt(neg(p))) +
            " och vars produkt är " +
            math(fmt(q)) + "."
        );

        steps.push(
            "Faktorisera ekvationen."
        );

        steps.push(
            math(
                `\\left(x-${par(r)}\\right)` +
                `\\left(x-${par(s)}\\right)=0`
            )
        );

        steps.push(
            "Använd nollproduktmetoden."
        );

        steps.push(
            math(
                `x=${fmt(r)}\\quad\\text{eller}\\quad` +
                `x=${fmt(s)}`
            )
        );

        return steps.join("\n\n");
    }

    /* =========================================
       FALL 4: pq-FORMELN
       ========================================= */

    steps.push(
        "Använd pq-formeln:"
    );

    steps.push(
        math(
            "x=-\\frac{p}{2}\\pm" +
            "\\sqrt{\\left(\\frac{p}{2}\\right)^2-q}"
        )
    );

    const halfP = div(p, rat(2));

    const discriminantPart = sub(
        mul(halfP, halfP),
        q
    );

    steps.push(
        `Här är ${math(`p=${fmt(p)}`)} ` +
        `och ${math(`q=${fmt(q)}`)}.`
    );

    steps.push(
        math(
            `x=-\\frac{${par(p)}}{2}\\pm` +
            `\\sqrt{\\left(\\frac{${par(p)}}{2}\\right)^2` +
            `-${par(q)}}`
        )
    );

    steps.push(
        math(
            `x=${fmt(neg(halfP))}\\pm` +
            `\\sqrt{${fmt(discriminantPart)}}`
        )
    );

    if (discriminantPart.n < 0) {

        steps.push(
            "Uttrycket under rottecknet är negativt. " +
            "Ekvationen saknar reella lösningar."
        );

    } else if (discriminantPart.n === 0) {

        steps.push(
            "Rotuttrycket är noll, alltså finns en dubbelrot."
        );

        steps.push(
            math(`x=${fmt(neg(halfP))}`)
        );

    } else {

        steps.push(
            "Beräkna båda lösningarna med plus " +
            "respektive minus framför rotuttrycket."
        );

        if (roots && roots.length === 2) {

            steps.push(
                math(
                    `x=${fmt(roots[0])}` +
                    `\\quad\\text{eller}\\quad` +
                    `x=${fmt(roots[1])}`
                )
            );

        } else {

            steps.push(
                math(
                    `x=${fmt(neg(halfP))}\\pm` +
                    `\\sqrt{${fmt(discriminantPart)}}`
                )
            );
        }
    }

    return steps.join("\n\n");
}


function makeQuadratic(level) {

    /**
     * Viktad slumpning:
     *
     * two: 4 av 7
     * double: 2 av 7
     * none: 1 av 7
     *
     * Observera att två slumpade rötter
     * ibland kan bli lika även i "two"-fallet.
     */
    const kind = pick([
        "two",
        "two",
        "two",
        "two",
        "double",
        "double",
        "none"
    ]);

	let a =
		level === 1
			? rat(1)
			: value(level, true);
    let b;
    let c;
    let answer;
    let explain;

	let roots = null;
	
    if (kind === "none") {

        // Konstruera en ekvation utan reella rötter.
        // Diskriminanten blir negativ.
        b = value(level);

        const t = value(level, true);

        c = add(
            div(
                mul(b, b),
                mul(rat(4), a)
            ),
            mul(a, mul(t, t))
        );

        answer = "\\text{Inga reella lösningar.}";

        explain = "Diskriminanten är negativ.";

    } else {

        // Välj två rötter.
        // Vid dubbelrot används samma värde två gånger.
        const r = value(level);

        const s =
            kind === "double"
                ? r
                : value(level);

		roots = [r, s];
		
        // Utveckla a(x-r)(x-s).
        b = neg(mul(a, add(r, s)));
        c = mul(a, mul(r, s));

        // Visa en eller två rötter.
        answer = eq(r, s)
            ? `x=${fmt(r)}`
            : `x=${fmt(r)}\\quad\\text{eller}\\quad x=${fmt(s)}`;
    }

	return {
		name: "Andragradsekvationer",
		q: polynomial(a, b, c),
		answer: answer,
		explain: explainQuadratic(a, b, c, roots)
	};
}


/* =========================================================
   5. LINJÄRA EKVATIONSSYSTEM
   ========================================================= */

/**
 * Genererar två linjära ekvationer:
 *
 * a*y + b*x = c
 * d*y + e*x = f
 *
 * Möjliga lösningstyper:
 * - exakt en lösning
 * - ingen lösning
 * - oändligt många lösningar
 */
function makeSystem(level) {

    // Viktad slumpning av lösningstyp.
    const kind = pick([
        "unique",
        "unique",
        "unique",
        "unique",
        "unique",
        "unique",
        "none",
		"none",
        "many"
    ]);

    let a, b, d, e, c, f;
    let answer, explain;

    if (kind === "unique") {

        // Skapa ett system vars determinant inte är 0.
        // Då finns exakt en lösning.
        let det;

        do {

            a = value(level);
            b = value(level);
            d = value(level);
            e = value(level);

            det = sub(
                mul(a, e),
                mul(b, d)
            );

        } while (det.n === 0);

        // Välj önskad lösning först.
        const x = value(level);
        const y = value(level);

        // Beräkna högerleden utifrån x och y.
        c = add(
            mul(a, y),
            mul(b, x)
        );

        f = add(
            mul(d, y),
            mul(e, x)
        );

        // Visa lösningen med en gemensam måsvinge.
        answer =
            `\\begin{cases}` +
            `x=${fmt(x)}\\\\` +
            `y=${fmt(y)}` +
            `\\end{cases}`;

        explain =
            "Eliminera en variabel eller använd substitution.";

    } else {

        // Skapa proportionella vänsterled.
        // Det ger antingen parallella linjer
        // eller två ekvationer för samma linje.
        do {

            a = value(level);
            b = value(level);

        } while (a.n === 0 && b.n === 0);

        const k = value(level, true);

        d = mul(k, a);
        e = mul(k, b);

        c = value(level);

        if (kind === "many") {

            // Även högerledet är proportionellt.
            // Ekvationerna beskriver samma linje.
            f = mul(k, c);

            answer =
                "\\text{Oändligt många lösningar}";

            explain =
                "Ekvationerna beskriver samma linje.";

        } else {

            // Högerledet bryter proportionaliteten.
            // Linjerna är parallella men olika.
            f = add(mul(k, c), rat(1));

            answer =
                "\\text{Ingen lösning}";

            explain =
                "Vänsterleden är proportionella " +
                "men högerleden är det inte.";
        }
    }

    return {
        name: "Linjära ekvationssystem",

        q:
            `\\begin{cases}` +
            `${fmt(a)}y+${fmt(b)}x=${fmt(c)}\\\\` +
            `${fmt(d)}y+${fmt(e)}x=${fmt(f)}` +
            `\\end{cases}`,

        answer,
        explain
    };
}

/* =========================================================
   LOGARITMER
   ========================================================= */

/**
 * Genererar slumpmässiga logaritmuppgifter.
 *
 * Nivå 1: Grundläggande logaritmlagar, bas 10.
 * Nivå 2: Även potenslagen för logaritmer.
 * Nivå 3: Rationella tal och förenklade bråk.
 * Nivå 4: Flerstegsekvationer och potenslagar.
 * Nivå 5: Andra baser än 10.
 *
 * Samtliga logaritmargument är positiva.
 * Facit genereras exakt utan avrundning.
 */
function makeLogarithm(level) {

    // Formatera logaritm med valfri bas.
    function log(arg, base = 10) {
        return base === 10
            ? `\\log\\left(${arg}\\right)`
            : `\\log_{${base}}\\left(${arg}\\right)`;
    }

    // Skapa positiva rationella tal.
    function positiveValue(rational = false) {
        const n = R(1, 12);
        const d = rational ? R(1, 9) : 1;

        return rat(n, d);
    }

    // Förkorta och formatera rationella tal.
    function show(r) {
        return fmt(r);
    }

    // Returnera ett uppgiftsobjekt.
    function task(question, answer, explanation) {
        return {
            name: "Logaritmer – nivå " + level,
            q: question,
            answer: answer,
            explain: explanation
        };
    }

    // Nivå 5 använder andra logaritmbaser.
    const base = level === 5
        ? pick([2, 3, 4, 5])
        : 10;

    /* =========================================
       NIVÅ 1: GRUNDLÄGGANDE LOGARITMER
       ========================================= */

    if (level === 1) {

        const type = R(1, 4);

        if (type === 1) {

            // log(10^n) = x
            const n = R(0, 4);
            const value = 10 ** n;

            return task(
                `${log(value)}=x`,
                `x=${n}`,
                "log(a)=b, läses som \"b är vad ska 10 höjas upp till för att det ska bli a.\"."
            );
        }

        if (type === 2) {

            // n = log(x)
            const n = R(0, 4);

            return task(
                `${n}=${log("x")}`,
                `x=${10 ** n}`,
                "Skriv om logaritmekvationen till potensform."
            );
        }

        if (type === 3) {

            // log(a) + log(b) = log(x)
            const a = R(1, 12);
            const b = R(1, 12);
			
			if (R(1,2) == 1){
				return task(
					`${log("x")}=${log(a)}+${log(b)}`,
					`x=${a * b}`,
					"Vid addition av logaritmer multipliceras argumenten, i log(a) så är a arugment."
				);
			}
			
            return task(
                `${log(a)}+${log(b)}=${log("x")}`,
                `x=${a * b}`,
                "Vid addition av logaritmer multipliceras argumenten."
            );
        }

        // log(a) - log(x) = log(b)
        const b = R(1, 9);
        const x = R(1, 12);
        const a = b * x;

        return task(
            `${log(a)}-${log("x")}=${log(b)}`,
            `x=${x}`,
            "Vid subtraktion av logaritmer divideras argumenten."
        );
    }

    /* =========================================
       NIVÅ 2: POTENSLAGEN
       ========================================= */

    if (level === 2) {

        const type = R(1, 3);

        if (type === 1) {

            // log(a^n) = x log(a)
            const a = R(2, 8);
            const n = R(2, 4);

            return task(
                `${log(a ** n)}=x${log(a)}`,
                `x=${n}`,
                "Använd potenslagen: log(a^n) = n log(a)."
            );
        }

        if (type === 2) {

            // n log(a) + log(b) = log(x)
            const a = R(2, 6);
            const b = R(2, 9);
            const n = R(2, 4);

            return task(
                `${n}${log(a)}+${log(b)}=${log("x")}`,
                `x=${(a ** n) * b}`,
                "Använd först potenslagen och sedan produktlagen."
            );
        }

        // n log(a) - log(b) = log(x)
        const a = R(2, 8);
        const n = R(2, 4);
        const b = R(1, 8);

        const result = rat(a ** n, b);

        return task(
            `${n}${log(a)}-${log(b)}=${log("x")}`,
            `x=${show(result)}`,
            "Använd potenslagen och därefter kvotlagen."
        );
    }

    /* =========================================
       NIVÅ 3: RATIONELLA TAL
       ========================================= */

    if (level === 3) {

		// Slumpa en av fyra uppgiftstyper.
		const type = R(1, 4);

		// Positiva rationella tal.
		const a = positiveValue(true);
		const b = positiveValue(true);

		// Addition av logaritmer.
		if (type === 1) {

			const result = mul(a, b);

			return task(
				`${log(show(a))}+${log(show(b))}=${log("x")}`,
				`x=${show(result)}`,
				"Multiplicera argumenten och förkorta bråket."
			);
		}

		// Subtraktion av logaritmer.
		if (type === 2) {

			const result = div(a, b);

			return task(
				`${log(show(a))}-${log(show(b))}=${log("x")}`,
				`x=${show(result)}`,
				"Dividera argumenten och förkorta bråket."
			);
		}

		// Potenslagen: bestäm exponenten x.
		if (type === 3) {

			const n = R(2, 4);

			const powered = rat(
				b.n ** n,
				b.d ** n
			);

			return task(
				`${log(show(powered))}=x${log(show(b))}`,
				`x=${n}`,
				"Använd potenslagen för logaritmer."
			);
		}

		// Potenslagen: bestäm argumentet x.
		// n*log(x) = log(a)
		const n = R(2, 3);

		// Välj ett rationellt värde för x.
		const x = positiveValue(true);

		// Konstruera högerledet x^n.
		const powered = rat(
			x.n ** n,
			x.d ** n
		);

		return task(
			`${n}${log("x")}=${log(show(powered))}`,
			`x=${show(x)}`,
			"Använd potenslagen och ta sedan den positiva n:te roten."
		);
	}

    /* =========================================
       NIVÅ 4: FLERSTEGSEKVATIONER
       ========================================= */

	if (level === 4) {

		// Slumpa en av fem uppgiftstyper.
		const type = R(1, 4);

		// Välj ett linjärt uttryck u = ax + b.
		// a får inte vara 0.
		const a = pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]);
		const b = R(-9, 9);

		// Bygg en snygg LaTeX-sträng för ax+b.
		function linear(a, b) {

			const coefficient =
				a === 1 ? "" :
				a === -1 ? "-" :
				String(a);

			const constant =
				b === 0 ? "" :
				b > 0 ? `+${b}` :
				String(b);

			return `${coefficient}x${constant}`;
		}

		const u = linear(a, b);

		// Lös ax+b = value.
		function solveLinear(value) {
			return rat(value - b, a);
		}

		// Formatera en lösning.
		function solution(value) {
			return `x=${fmt(value)}`;
		}

		// Hjälpfunktion för att skapa en uppgift.
		function create(question, answer, explanation) {

			return task(
				question,
				answer,
				explanation
			);
		}

		// Typ 1: log(ax+b) = log(c)
		if (type === 1) {

			const c = R(1, 30);
			const x = solveLinear(c);

			return create(
				`${log(u)}=${log(c)}`,
				solution(x),
				`Sätt argumenten lika: ${u}=${c}.`
			);
		}

		// Typ 2: 2log(ax+b)+log(c)=log(d)
		if (type === 2) {

			const value = R(1, 12);
			const c = R(2, 8);

			const d = value * value * c;
			const x = solveLinear(value);

			return create(
				`2${log(u)}+${log(c)}=${log(d)}`,
				solution(x),
				`Använd potenslagen och produktlagen. ` +
				`Då gäller (${u})^2=${value * value}. ` +
				`Kom ihåg att ${u}>0.`
			);
		}

		// Typ 3: log(ax+b)+log(c)=log(d)
		if (type === 3) {

			const value = R(1, 15);
			const c = R(2, 9);

			const d = value * c;
			const x = solveLinear(value);

			return create(
				`${log(u)}+${log(c)}=${log(d)}`,
				solution(x),
				`Använd produktlagen och lös ${u}=${value}.`
			);
		}

		// Typ 4: log(ax+b)=2log(c)-log(d)
		const c = R(2, 9);
		const d = R(2, 8);

		const value = rat(c * c, d);

		// Lös ax+b = c²/d med rationella tal.
		const x = rat(
			value.n - b * value.d,
			a * value.d
		);

		return create(
			`${log(u)}=2${log(c)}-${log(d)}`,
			solution(x),
			`Använd potenslagen och kvotlagen. ` +
			`Då får vi ${u}=${fmt(value)}.`
		);
	}

    /* =========================================
       NIVÅ 5: ANDRA BASER
       ========================================= */

if (level === 5) {

	const type = R(1, 5);

	if (type === 1) {

		const n = R(1, 5);

		return task(
			`${log(base ** n, base)}=x`,
			`x=${n}`,
			"Logaritmen anger exponenten för den valda basen."
		);
	}

	if (type === 2) {

		const n = R(1, 5);

		return task(
			`${n}=${log("x", base)}`,
			`x=${base ** n}`,
			"Skriv om från logaritmform till potensform."
		);
	}

	if (type === 3) {

		const a = base ** R(1, 3);
		const b = base ** R(1, 3);

		return task(
			`${log(a, base)}+${log(b, base)}=${log("x", base)}`,
			`x=${a * b}`,
			"Produktlagen gäller för alla tillåtna logaritmbaser."
		);
	}
	
	// Typ 4: log_b((ax+c)^2) - log_b(d) = log_b(d)
	if (type === 4) {

		// Välj koefficienter för ett linjärt uttryck.
		const a = pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]);
		const b = R(-9, 9);

		// Välj en positiv rotstorlek.
		const root = R(1, 9);

		// Positivt tal som används i kvotlagen.
		const c = R(1, 9);

		// Välj d så att ekvationen får exakta lösningar.
		const d = rat(root * root, c);

		const coefficient =
			a === 1 ? "" :
			a === -1 ? "-" :
			String(a);

		const constant =
			b === 0 ? "" :
			b > 0 ? `+${b}` :
			String(b);

		const u = `${coefficient}x${constant}`;

		// Lös ax+b = ±root.
		const x1 = rat(root - b, a);
		const x2 = rat(-root - b, a);

		return task(
			`${log(`\\left(${u}\\right)^2`, base)}` +
			`-${log(c, base)}=${log(fmt(d), base)}`,

			`x=${fmt(x1)}\\quad\\text{eller}\\quad x=${fmt(x2)}`,

			"Använd kvotlagen och lös andragradsekvationen."
		);
	}
	    // Typ 5: Kombinera potenslagen och kvotlagen
		// med andra logaritmbaser.

		const n = R(1, 3);
		const a = base ** R(1, 3);
		const b = base ** R(1, 3);

		const result = rat(a ** n, b);

		return task(
			`${n}${log(a, base)}-${log(b, base)}=${log("x", base)}`,
			`x=${fmt(result)}`,
			"Använd potenslagen och kvotlagen för att bestämma x."
		);
	}
}

/* =========================================================
   6. PROGRAMMETS TILLSTÅND
   ========================================================= */

// Räknar hur många uppgifter som genererats.
let count = 0;

// Lagrar den uppgift som visas just nu.
let problem = null;


/* =========================================================
   7. MATHJAX-RENDERING
   ========================================================= */

/**
 * Uppdaterar matematiska uttryck med MathJax.
 *
 * Anropas när en ny uppgift genereras
 * och när facit visas.
 */
function typeset() {

    if (window.MathJax?.typesetPromise) {

        // Rensa tidigare MathJax-rendering.
        MathJax.typesetClear?.([
            $("problem"),
            $("solution")
        ]);

        // Rendera uppgift och facit.
        MathJax.typesetPromise([
            $("problem"),
            $("solution")
        ]).catch(console.error);
    }
}


/* =========================================================
   8. GENERERA OCH VISA NY UPPGIFT
   ========================================================= */

/**
 * Läser valda områden och svårighetsgrad.
 *
 * Väljer ett slumpmässigt område och genererar
 * en ny uppgift från rätt generator.
 */
function next() {

    // Hämta alla markerade matematikområden.
    const topics = [
        ...document.querySelectorAll(
			'input[name="topic"\]:checked'
        )
    ].map(x => x.value);

    // Minst ett område måste vara markerat.
    if (!topics.length) {
        $("notice").textContent =
            "Markera minst ett område.";
        return;
    }

    $("notice").textContent = "";

    // Hämta vald svårighetsgrad.
    const level = Number($("level").value);

    // Slumpa ett av de markerade områdena.
    const t = pick(topics);

    // Generera uppgift beroende på område.
    switch (t) {

        case "potens":
            problem = makePower(level);
            break;

        case "andragrad":
            problem = makeQuadratic(level);
            break;

        case "system":
            problem = makeSystem(level);
            break;

        case "logaritmer":
            problem = makeLogarithm(level);
            break;

        default:
            $("notice").textContent =
                "Okänt matematikområde: " + t;
            return;
    }

    // Visa områdets namn.
    $("category").textContent = problem.name;

    // Visa uppgiften med MathJax.
    $("problem").textContent =
        `\\[${problem.q}\\]`;

    // Dölj föregående facit.
    $("solution").hidden = true;
    $("solution").textContent = "";

    // Visa instruktion.
    $("hint").textContent =
        "Lös uppgiften på papper innan du kollar på facit.";

    // Uppdatera uppgiftsräknaren.
    $("counter").textContent =
        `Genererade uppgifter: ${++count}`;

    // Rendera matematiska uttryck.
    typeset();
}


/* =========================================================
   9. KNAPPAR OCH HÄNDELSER
   ========================================================= */

// Knappen "Nästa uppgift".
$("next").addEventListener("click", next);

// Knappen "Visa facit".
$("reveal").addEventListener("click", () => {

    if (!problem) {
        return;
    }

    // Visa facit och förklaringen.
    $("solution").hidden = false;

    $("solution").textContent =
        `Facit: \\[${problem.answer}\\] ${problem.explain}`;

    typeset();
});

// Generera ny uppgift när område eller nivå ändras.
document.querySelectorAll(
    'input[name="topic"], #level'
).forEach(element => {

    element.addEventListener(
        "change",
        next
    );
});


/* =========================================================
   10. STARTA PROGRAMMET
   ========================================================= */

// Generera första uppgiften när sidan laddas.
next();