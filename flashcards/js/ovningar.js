"use strict";
const $ = id => document.getElementById(id);
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
function rat(n,d=1){if(d<0){n=-n;d=-d}if(!d)throw Error('Nollnämnare');const g=gcd(Math.abs(n),d)||1;return {n:n/g,d:d/g}}
const add=(a,b)=>rat(a.n*b.d+b.n*a.d,a.d*b.d);
const sub=(a,b)=>rat(a.n*b.d-b.n*a.d,a.d*b.d);
const mul=(a,b)=>rat(a.n*b.n,a.d*b.d);
const div=(a,b)=>rat(a.n*b.d,a.d*b.n);
const neg=a=>rat(-a.n,a.d);
const eq=(a,b)=>a.n===b.n&&a.d===b.d;
const z=rat(0);
const R=(lo,hi)=>lo+Math.floor(Math.random()*(hi-lo+1));
const pick=a=>a[R(0,a.length-1)];

function value(level,nonzero=false){let a;
	do{
		let d=level<=2?1:level===3?R(1,9):R(1,24);
		let n=R(level===1?0:-12,12);a=rat(n,d)
	}while(nonzero&&a.n===0);
	return a
}

function fmt(a){
	return a.d===1?String(a.n):`\\frac{${a.n}}{${a.d}}`
}

function signed(a) {
    return a.n < 0
        ? `\\left(${fmt(a)}\\right)`
        : fmt(a);
}

function polynomial(a, b, c) {

    function term(coefficient, variable, first = false) {

        // Hoppa över termer med koefficient 0
        if (coefficient.n === 0) {
            return "";
        }

        const negative = coefficient.n < 0;

        // Använd absolutbeloppet av koefficienten
        const absCoefficient = rat(
            Math.abs(coefficient.n),
            coefficient.d
        );

        // Utelämna koefficienten 1 framför x och x²
        const number =
            variable && absCoefficient.n === absCoefficient.d
                ? ""
                : fmt(absCoefficient);

        // Anpassa parenteser om koefficienten är ett bråk
        const formattedNumber =
            number && absCoefficient.d !== 1 && variable
                ? `\\left(${number}\\right)`
                : number;

        const sign = negative
            ? "-"
            : first ? "" : "+";

        return sign + formattedNumber + variable;
    }

    const result =
        term(a, "x^2", true) +
        term(b, "x") +
        term(c, "");

    return (result || "0") + "=0";
}


function makePower(level) {

    // Formatera en exponent som heltal eller bråk.
    function exponent(n, d = 1) {
        const r = rat(n, d);

        return r.d === 1
            ? String(r.n)
            : `\\frac{${r.n}}{${r.d}}`;
    }

    // Skapa slumpmässiga exponenter.
    function randomExponent(rational = false) {
        const n = R(-8, 8);
        const d = rational ? R(1, 9) : 1;

        return rat(n, d);
    }

    // Beräkna summan av två rationella exponenter.
    function addExp(a, b) {
        return rat(
            a.n * b.d + b.n * a.d,
            a.d * b.d
        );
    }

    // Beräkna differensen.
    function subExp(a, b) {
        return rat(
            a.n * b.d - b.n * a.d,
            a.d * b.d
        );
    }

    // Beräkna produkten.
    function mulExp(a, b) {
        return rat(a.n * b.n, a.d * b.d);
    }

    // Formatera exponent i LaTeX.
    function exp(r) {
        return exponent(r.n, r.d);
    }

    // Nivå 3: två obekanta exponenter.
    if (level === 3) {

    // Välj två olika primtal.
    const primes = [2, 3, 5, 7];

    const p = pick(primes);
    const q = pick(
        primes.filter(prime => prime !== p)
    );

    // Sammansatt bas: p^u * q^v
    const u = R(1, 3);
    const v = R(1, 3);

    const combinedBase = (p ** u) * (q ** v);

    // Känd exponent
    const a = R(-4, 5);

    // Extra känd exponent på höger sida
    const extra = R(-3, 3);

    // Välj en av flera uppgiftstyper.
    const type = R(1, 4);

    let question;
    let x;
    let y;

    if (type === 1) {

        // (p^u q^v)^a * q^x = p^y
        x = -v * a;
        y = u * a;

        question =
            `${combinedBase}^{${a}}` +
            `\\cdot${q}^{x}=${p}^{y}`;

    } else if (type === 2) {

        // (p^u q^v)^a * p^x = q^y
        x = -u * a;
        y = v * a;

        question =
            `${combinedBase}^{${a}}` +
            `\\cdot${p}^{x}=${q}^{y}`;

    } else if (type === 3) {

        // (p^u q^v)^a * p^x = q^y * p^extra
        x = extra - u * a;
        y = v * a;

        question =
            `${combinedBase}^{${a}}` +
            `\\cdot${p}^{x}=` +
            `${q}^{y}\\cdot${p}^{${extra}}`;

    } else {

        // (p^u q^v)^a * q^x = p^y * q^extra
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

    // Nivå 5: olika baser som är potenser
    // av samma grundtal.
    if (level === 5) {

		// Välj en gemensam grundbas.
		const base = pick([2, 3, 5]);

		// Skapa tre olika baser som potenser
		// av samma grundbas.
		const powers = [1, 2, 3];

		// Blanda ordningen med Fisher-Yates.
		for (let i = powers.length - 1; i > 0; i--) {
			const j = R(0, i);

			[powers[i], powers[j]] =
				[powers[j], powers[i]];
		}

		const [p1, p2, p3] = powers;

		const base1 = base ** p1;
		const base2 = base ** p2;
		const base3 = base ** p3;

		// Välj exponenter och beräkna x.
		// p1*a + p2*b = p3*x
		const x = R(-6, 6);
		const b = R(-6, 6);

		// Välj a så att lösningen blir ett heltal.
		const numerator = p3 * x - p2 * b;

		// Om a inte blir heltal, generera igen.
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

    // Nivå 1, 2 och 4.
    const rational = level === 2 || level === 4;

    let baseLatex;

    if (level === 4) {
        const numerator = R(1, 8);
        const denominator = R(2, 9);
        const r = rat(numerator, denominator);

        baseLatex =
            `\\left(\\frac{${r.n}}{${r.d}}\\right)`;
    } else {
        baseLatex = String(R(2, 9));
    }

    const a = randomExponent(rational);
    const b = randomExponent(rational);

    const operation = pick([
        "multiplication",
        "division",
        "power"
    ]);

    let q;
    let result;
    let explain;

    if (operation === "multiplication") {

        result = addExp(a, b);

        q =
            `${baseLatex}^{${exp(a)}}\\cdot` +
            `${baseLatex}^{${exp(b)}}=` +
            `${baseLatex}^{x}`;

        explain =
            "Vid multiplikation med samma bas " +
            "adderas exponenterna.";
    }

    else if (operation === "division") {

        result = subExp(a, b);

        q =
            `\\frac{${baseLatex}^{${exp(a)}}}` +
            `{${baseLatex}^{${exp(b)}}}=` +
            `${baseLatex}^{x}`;

        explain =
            "Vid division med samma bas " +
            "subtraheras exponenterna.";
    }

    else {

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

function makeQuadratic(level){
	// Konstruera från önskade rötter för att styra svarets taltyp.
	const kind = pick([
		'two',
		'two',
		'two',
		'two',
		'double',
		'double',
		'none'
	]);
	let a=value(level,true),b,c,answer,explain;
	if(kind==='none'){
		b=value(level);
		const t=value(level,true);
		c=add(div(mul(b,b),mul(rat(4),a)),mul(a,mul(t,t)));
		answer='\\text{Inga reella lösningar.}';explain='Diskriminanten är negativ.';
	}else{
		const r=value(level),s=kind==='double'?r:value(level);
		b=neg(mul(a,add(r,s)));c=mul(a,mul(r,s));
		answer=eq(r,s)?`x=${fmt(r)}`:`x=${fmt(r)}\\quad\\text{eller}\\quad x=${fmt(s)}`;
		explain = `Faktorisera: \\(a(x-r)(x-s)=0\\), med \\(r=${fmt(r)}\\) och \\(s=${fmt(s)}\\).`;
	}
return {name:'Andragradsekvationer',q:polynomial(a,b,c),answer,explain};
}

function makeSystem(level){
	const kind=pick(['unique','unique','unique','unique','none','many']);
	let a,b,d,e,c,f,answer,explain;
	if(kind==='unique'){
		let det;do{a=value(level);b=value(level);
		d=value(level);e=value(level);
		det=sub(mul(a,e),mul(b,d))}while(det.n===0);
		const x=value(level),y=value(level);
		c=add(mul(a,y),mul(b,x));
		f=add(mul(d,y),mul(e,x));
		answer = `\\begin{cases}
		x=${fmt(x)} \\\\
		y=${fmt(y)}
		\\end{cases}`;
		explain='Eliminera en variabel eller använd substitution.';
	}else{
		do{
			a=value(level);
			b=value(level)}
		while(a.n===0&&b.n===0);
		const k=value(level,true);
		d=mul(k,a);
		e=mul(k,b);
		c=value(level);
		f=kind==='many'?mul(k,c):add(mul(k,c),rat(1));
		answer=kind==='many'?'\\text{Oändligt många lösningar}':'\\text{Ingen lösning}';
		explain=kind==='many'?'Ekvationerna beskriver samma linje.':'Vänsterleden är proportionella men högerleden är det inte.';
	}
	return {name:'Linjära ekvationssystem',q:`\\begin{cases}${fmt(a)}y+${fmt(b)}x=${fmt(c)}\\\\${fmt(d)}y+${fmt(e)}x=${fmt(f)}\\end{cases}`,answer,explain};
}

let count=0,problem=null;

function typeset(){
	if(window.MathJax?.typesetPromise){
		MathJax.typesetClear?.([$('problem'),$('solution')]);
		MathJax.typesetPromise([$('problem'),$('solution')]).catch(console.error)
	}
}

function next(){
	const topics=[...document.querySelectorAll('input[name="topic"]:checked')].map(x=>x.value);
	if(!topics.length){
		$('notice').textContent='Markera minst ett område.';
		return
	} 
	$('notice').textContent='';
	const level=Number($('level').value);
	const t=pick(topics);problem=t==='potens'?makePower(level):t==='andragrad'?makeQuadratic(level):makeSystem(level);
	$('category').textContent=problem.name;
	$('problem').textContent=`\\[${problem.q}\\]`;
$('solution').hidden=true;$('solution').textContent='';
$('hint').textContent='Lös uppgiften på papper innan du kollar på facit.';$('counter').textContent=`Genererade uppgifter: ${++count}`;typeset()}
$('next').addEventListener('click',next);
$('reveal').addEventListener('click',()=>{if(!problem)return;$('solution').hidden=false;$('solution').textContent=`Facit: \\[${problem.answer}\\]  ${problem.explain}`;typeset()});
document.querySelectorAll('input[name="topic"],#level').forEach(x=>x.addEventListener('change',next));
next();
