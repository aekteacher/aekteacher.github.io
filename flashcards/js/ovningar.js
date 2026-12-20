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

function makePower(level){
	const base=R(2,8), forward=Math.random()<.5;
	if(forward){const a=R(0,level===1?5:8),b=R(0,level===1?5:8),op=pick(['mul','div','power']);
	if(op==='mul')return {name:'Potenslagar',q:`${base}^{${a}}\\cdot ${base}^{${b}}=\\ ?`,answer:`${base}^{${a+b}}`,explain:`Exponenterna adderas: ${a}+${b}=${a+b}.`};
	if(op==='div')return {name:'Potenslagar',q:`\\frac{${base}^{${a}}}{${base}^{${b}}}=\\ ?`,answer:`${base}^{${a-b}}`,explain:`Exponenterna subtraheras: ${a}-${b}=${a-b}.`};
	return {name:'Potenslagar',q:`(${base}^{${a}})^{${b}}=\\ ?`,answer:`${base}^{${a*b}}`,explain:'Multiplicera exponenterna.'};	}
	const a=R(0,5),b=R(0,5),m=R(level===1?0:-5,6),target=a*m+b;
	return {name:'Potenslagar – bestäm exponenten',q:`(${base}^{${a}})^m\\cdot ${base}^{${b}}=${base}^{${target}}`,answer:`m=${a===0?'\\text{se förklaring}':fmt(rat(m))}`,explain:a===0?`Eftersom första faktorn är 1 är varje m en lösning om ${b}=${target}.`:`${a}m+${b}=${target}, alltså m=${m}.`};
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
function typeset(){if(window.MathJax?.typesetPromise){MathJax.typesetClear?.([$('problem'),$('solution')]);
MathJax.typesetPromise([$('problem'),$('solution')]).catch(console.error)}}
function next(){const topics=[...document.querySelectorAll('input[name="topic"]:checked')].map(x=>x.value);
if(!topics.length){$('notice').textContent='Markera minst ett område.';
return} $('notice').textContent='';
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
