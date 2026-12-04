import {ellipseLesson} from './ellipse.mjs';
import {tr} from './translation.mjs?v=4';

const node = (tag, body) => '<' + tag + '>' + body + '</' + tag + '>';
const tokens = value => (String(value).match(/\d+(?:\.\d+)?|[\p{L}]+|[^\s]/gu) || []).map(token => {
  if (/^\d/.test(token)) return node('mn', token);
  if (/^\p{L}/u.test(token)) return node('mi', token);
  return node('mo', token === '<' ? '&lt;' : token);
}).join('');
const m = (parts, ...markup) => parts.reduce((result, part, i) => result + tokens(part) + (markup[i] || ''), '');
const group = value => node('mrow', value);
const textLabel = value => node('mtext', value);
const sub = (base, index) => {
  const baseMath = base.endsWith('⃗') ? vec(base.slice(0,-1)) : tokens(base);
  const indexMath = /^[a-z,]{2,}$/i.test(index) ? textLabel(index) : tokens(index);
  return node('msub', group(baseMath) + group(indexMath));
};
const power = (base, exponent = 2) => node('msup', group(base) + group(tokens(exponent)));
const square = value => power(tokens(value));
const frac = (top, bottom) => node('mfrac', group(top) + group(bottom));
const root = value => node('msqrt', group(value));
const mark = (base, accent) => '<mover accent="true">' + group(base) + node('mo', accent) + '</mover>';
const vec = value => mark(tokens(value), '→');
const half = frac(tokens(1), tokens(2));
const fraction = (top, bottom) => frac(tokens(top), tokens(bottom));
const math = formula => '<math display="block">' + group(formula) + '</math>';

const formulas = {
 '5-1': [[m`${sub('f','s')} ≤ ${sub('μ','s')} N`,m`${sub('f','k')} = ${sub('μ','k')} N`],[
 ['fₛ, fₖ','Magnitudes of static and kinetic friction, in newtons. Static friction adjusts to prevent slip. Kinetic friction applies while the surfaces slide.','Statik ve kinetik sürtünme büyüklükleri (newton). Statik sürtünme kaymayı önleyecek değeri alır. Kinetik sürtünme yüzeyler kayarken etkir.'],
 ['μₛ, μₖ','Static and kinetic friction coefficients for the two surfaces. Both are dimensionless.','İki yüzey arasındaki statik ve kinetik sürtünme katsayıları. İkisi de boyutsuzdur.'],
 ['N','Normal force magnitude, perpendicular to the contact surface (N).','Temas yüzeyine dik normal kuvvetin büyüklüğü (N).']]],
 '5-2': [[m`${sub('f','s,max')} = ${sub('μ','s')} N`,m`${sub('μ','s')} = tan ${sub('θ','crit')}`],[
 ['fₛ,ₘₐₓ','Largest possible static friction magnitude before slipping (N).','Kayma başlamadan önceki en büyük statik sürtünme (N).'],
 ['μₛ, N','Static friction coefficient and normal force magnitude (N), respectively.','Sırasıyla statik sürtünme katsayısı ve normal kuvvet büyüklüğü (N).'],
 ['θcrit','Incline angle to the horizontal at which an otherwise unforced block starts to slip.','Başka bir kuvvet uygulanmayan bloğun kaymaya başladığı, yatayla ölçülen eğim açısı.']]],
 '5-3': [[m`a = g (sin θ − ${sub('μ','k')} cos θ)`,m`${sub('v','max')} = ${root(m`${sub('μ','s')} g r`)}`],[
 ['a','Downhill acceleration (m/s²) for a block already sliding downhill. A negative result means it is slowing down.','Aşağı kayan bloğun eğim aşağı yönlü ivmesi (m/s²). Negatif sonuç bloğun yavaşladığını gösterir.'],
 ['g, θ','Gravitational acceleration magnitude (m/s²) and incline angle measured from the horizontal.','Yerçekimi ivmesinin büyüklüğü (m/s²) ve yatayla ölçülen eğim açısı.'],
 ['μₖ, μₛ','Kinetic coefficient for the sliding block and static coefficient for the flat turn, respectively.','Sırasıyla kayan blok için kinetik, düz viraj için statik sürtünme katsayısı.'],
 ['vₘₐₓ, r','Maximum speed without slipping (m/s) on a flat turn of radius r (m).','Yarıçapı r (m) olan düz virajda kaymadan ulaşılabilecek en yüksek sürat (m/s).']]],
 '5-4': [[m`${vec('a')} ′ = ${vec('a')} − ${vec('A')}`,m`${sub('F⃗','fict')} = −m ${vec('A')}`,m`tan θ = ${fraction('A','g')}`],[
 ['a⃗′, a⃗, A⃗','Object acceleration relative to the translating frame, object acceleration relative to the ground, and frame acceleration relative to the ground (m/s²).','Sırasıyla cismin öteleme yapan sisteme göre ivmesi, cismin yere göre ivmesi ve sistemin yere göre ivmesi (m/s²).'],
 ['F⃗fict, m','Inertial force (N) in the accelerating frame and object mass (kg). The minus sign points opposite the frame acceleration.','İvmeli sistemdeki eylemsizlik kuvveti (N) ve cismin kütlesi (kg). Eksi işareti sistemin ivmesine zıt yönü gösterir.'],
 ['θ, A, g','String tilt from vertical in a horizontally accelerating cabin, horizontal acceleration magnitude, and gravity magnitude.','Yatayda ivmelenen kabindeki ipin düşeyle açısı, yatay ivme büyüklüğü ve yerçekimi ivmesi büyüklüğü.']]],
 '5-5': [[m`N ≈ 0`,m`${sub('a⃗','rel')} = ${sub('a⃗','object')} − ${sub('a⃗','frame')}`],[
 ['N','Normal force or scale reading (N), approximately zero in shared free fall.','Normal kuvvet veya tartının gösterdiği kuvvet (N). Birlikte serbest düşmede yaklaşık sıfırdır.'],
 ['a⃗rel, a⃗object, a⃗frame','Acceleration relative to the apparatus, and accelerations of the object and apparatus measured in the same inertial frame (m/s²).','Düzeneğe göre ivme ile cismin ve düzeneğin aynı eylemsiz sistemde ölçülen ivmeleri (m/s²).']]],
 '5-6': [[m`${sub('a','r')} = ${frac(square('v'),m`r`)}`,m`ω = ${fraction('v','r')}`,m`tan θ = ${frac(square('v'),m`r g`)}`,m`${sub('v','top,min')} = ${root(m`g r`)}`],[
 ['aᵣ, v, r','Inward acceleration magnitude (m/s²), speed (m/s), and circle radius (m).','Merkezcil ivme büyüklüğü (m/s²), sürat (m/s) ve çember yarıçapı (m).'],
 ['ω','Angular speed in radians per second.','Radyan/saniye cinsinden açısal sürat.'],
 ['θ, g','Bank angle for a frictionless turn, and gravitational acceleration magnitude (m/s²).','Sürtünmesiz virajın yatayla yaptığı açı ve yerçekimi ivmesi büyüklüğü (m/s²).'],
 ['vtop,min','Minimum speed at the top for contact on the inside of a vertical loop (m/s).','Düşey çemberin iç tarafında tepe noktasında teması koruyan en düşük sürat (m/s).']]],
 '5-7': [[m`${sub('v','t,lin')} = ${fraction('m g','b')}`,m`${sub('v','t,quad')} = ${root(fraction('m g','c'))}`],[
 ['vt,lin, vt,quad','Terminal speeds (m/s) under linear drag bv and quadratic drag cv², respectively. At terminal speed drag balances weight if buoyancy is negligible.','Sırasıyla bv doğrusal ve cv² karesel direnç modellerindeki limit süratler (m/s). Kaldırma kuvveti ihmal edilirse limit süratte direnç ağırlığı dengeler.'],
 ['m, g','Object mass (kg) and gravitational acceleration magnitude (m/s²).','Cismin kütlesi (kg) ve yerçekimi ivmesi büyüklüğü (m/s²).'],
 ['b, c','Linear drag coefficient (kg/s) and quadratic drag coefficient (kg/m).','Doğrusal direnç katsayısı (kg/s) ve karesel direnç katsayısı (kg/m).']]],
 '6-1': [[m`F = ${frac(m`G ${sub('m',1)} ${sub('m',2)}`,square('r'))}`,m`${vec('g')} = − ${frac(m`G M`,square('r'))} ${mark(m`r`,'^')}`,m`g = ${fraction('F','m')}`],[
 ['F, G','F is the magnitude of gravitational force (N). G is the universal gravitational constant, approximately 6.674 × 10⁻¹¹ N·m²/kg².','F kütleçekim kuvvetinin büyüklüğüdür (N). G evrensel kütleçekim sabitidir, yaklaşık 6,674 × 10⁻¹¹ N·m²/kg².'],
 ['m₁, m₂, r','The two masses (kg) and the distance between their centers (m). Doubling r makes the force one quarter as large.','İki kütle (kg) ve merkezleri arasındaki uzaklık (m). r iki katına çıkarsa kuvvet dörtte bire iner.'],
 ['M, m','M is the source mass creating the field. m is the test mass experiencing force F. Both are in kilograms.','M alanı oluşturan kaynak kütle, m ise F kuvvetini hisseden test kütlesidir. İkisi de kg cinsindendir.'],
 ['g⃗, g, r̂','g⃗ is the gravitational field vector (N/kg or m/s²), and g is its magnitude. r̂ points from the source toward the test mass, so the minus sign makes the field point inward.','g⃗ kütleçekim alanı vektörüdür (N/kg veya m/s²), g ise büyüklüğüdür. r̂ kaynaktan test kütlesine doğru birim vektördür. Eksi işareti alanın kaynağa doğru yöneldiğini gösterir.']]],
 '6-2': [[m`e = ${root(m`1 − ${frac(square('b'),square('a'))}`)}`,m`r(θ) = ${fraction('p','1 + e cos θ')}`,m`${sub('r','p')} = a(1−e)`,m`${sub('r','a')} = a(1+e)`],[
 ['e, a, b','Eccentricity (dimensionless), semimajor axis, and semiminor axis. The last two are lengths.','Dışmerkezlik (boyutsuz), yarı büyük eksen ve yarı küçük eksen. Son ikisi uzunluktur.'],
 ['r(θ), θ, p','Distance from the occupied focus at angle θ, angle measured from periapsis, and semi-latus rectum p = a(1−e²).','θ açısında dolu odağa uzaklık, en yakın yörünge noktasından ölçülen açı ve p = a(1−e²) yarı odak kirişi.'],
 ['rₚ, rₐ','Closest and farthest distances to the focus, respectively.','Sırasıyla odağa en yakın ve en uzak mesafe.']]],
 '6-3': [[m`${square('T')} = ${frac(m`4 ${square('π')} ${power(m`a`,3)}`,m`G(M+m)`)}`,m`${sub('r','p')} ${sub('v','p')} = ${sub('r','a')} ${sub('v','a')}`],[
 ['T, a','Orbital period (s) and semimajor axis of the relative orbit (m).','Yörünge periyodu (s) ve göreli yörüngenin yarı büyük ekseni (m).'],
 ['G, M, m','Gravitational constant and masses of the two bodies (kg).','Kütleçekim sabiti ve iki cismin kütleleri (kg).'],
 ['rₚ, rₐ, vₚ, vₐ','Distances at periapsis and apoapsis (m), followed by the corresponding tangential speeds (m/s).','En yakın ve en uzak yörünge mesafeleri (m) ve bu noktalardaki teğetsel süratler (m/s).']]],
 '6-4': [[m`G M = ${frac(m`4 ${square('π')} ${power(m`r`,3)}`,square('T'))} = g ${square('R')}`,m`${sub('M',1)} ${sub('a',1)} = ${sub('M',2)} ${sub('a',2)}`,m`δ ≈ ${power(m`(${frac(m`${sub('R','p')}`,m`${sub('R','★')}`)})`)}`],[
 ['G, M, r, T','Gravitational constant, Moon’s mass (kg), orbiter radius from the Moon’s center (m), and orbital period (s). The orbital form assumes the orbiter is much lighter than the Moon.','Kütleçekim sabiti, Ay’ın kütlesi (kg), Ay merkezinden yörünge yarıçapı (m) ve yörünge periyodu (s). Yörünge bağıntısında uydu Ay’dan çok daha hafiftir.'],
 ['g, R','Gravity at the Moon’s surface (m/s²) and Moon’s radius (m).','Ay yüzeyindeki yerçekimi ivmesi (m/s²) ve Ay’ın yarıçapı (m).'],
 ['M₁, M₂, a₁, a₂','Masses of the binary stars and semimajor axes of each star’s orbit about their common center of mass.','Çift yıldızın kütleleri ve her yıldızın ortak kütle merkezi çevresindeki yörüngesinin yarı büyük ekseni.'],
 ['δ, Rₚ, R★','Fraction of stellar light blocked in a transit, planet radius, and star radius. The estimate assumes a uniform stellar disk.','Geçişte engellenen yıldız ışığı oranı, gezegen yarıçapı ve yıldız yarıçapı. Tahmin yıldız diskinin düzgün parlaklıkta olduğunu varsayar.']]],
 '6-5': [[m`${fraction('g(h)','g(0)')} = ${power(m`(${fraction('R','R+h')})`)}`,m`Δg ≈ ${frac(m`2 G M L`,power(m`r`,3))}`,m`${sub('v','circ')} = ${root(fraction('G M','r'))}`],[
 ['g(h), g(0), h, R','Gravity magnitude at altitude h and at the surface of a spherical body of radius R. Both distances are measured in meters.','Yarıçapı R olan küresel cismin h irtifasındaki ve yüzeyindeki yerçekimi ivmesi büyüklükleri. İki mesafe de metre cinsindendir.'],
 ['Δg, L','Difference in gravity magnitudes over a short radial separation L (m). The approximation requires L much smaller than r.','Radyal yönde kısa L (m) mesafesi boyunca yerçekimi ivmesi büyüklüklerinin farkı. Yaklaşımda L, r’den çok küçüktür.'],
 ['G, M, r, vcirc','Gravitational constant, source mass (kg), distance from its center (m), and circular orbital speed there (m/s).','Kütleçekim sabiti, kaynak kütle (kg), merkezinden ölçülen uzaklık (m) ve oradaki dairesel yörünge sürati (m/s).']]],
 '6-6': [[m`${sub('ω','rel')} ≈ ${fraction('360°','day')} − ${fraction('13°','day')}`],[
 ['ωrel','Relative angular rate between Earth’s rotation and the Moon’s eastward motion in the simple lunar-rise model.','Basit Ay doğuşu modelinde Dünya’nın dönüşü ile Ay’ın doğuya hareketi arasındaki göreli açısal hız.'],
 ['360°, 13°','Approximate angles swept by Earth and the Moon per day in the model. Subtract them because both motions are eastward.','Modelde Dünya ve Ay’ın günde taradığı yaklaşık açılar. İki hareket de doğuya olduğu için açısal hızlar çıkarılır.']]],
 '7-1': [[m`W = ${vec('F')} · Δ${vec('r')} = F d cos θ`,m`W = ${sub('F','x')} Δx + ${sub('F','y')} Δy + ${sub('F','z')} Δz`],[
 ['W','Work done by the constant force (J). Its sign follows the component of force along the displacement.','Sabit kuvvetin yaptığı iş (J). İşareti kuvvetin yer değiştirme doğrultusundaki bileşenine bağlıdır.'],
 ['F⃗, F, Δr⃗, d, θ','Force vector, its magnitude (N), displacement vector, its magnitude (m), and angle between the two vectors.','Kuvvet vektörü, büyüklüğü (N), yer değiştirme vektörü, büyüklüğü (m) ve iki vektör arasındaki açı.'],
 ['Fₓ, Fᵧ, F𝓏, Δx, Δy, Δz','Force and displacement components along the x, y, and z axes. Match components along the same axis.','x, y ve z eksenleri boyunca kuvvet ve yer değiştirme bileşenleri. Aynı eksendeki bileşenleri eşleştir.']]],
 '7-2': [[m`W = ${node('msubsup',tokens('∫')+group(sub('x','i'))+group(sub('x','f')))} ${sub('F','x')}(x) dx`,m`W = ∫ ${vec('F')} · d${vec('r')}`],[
 ['W, Fₓ(x)','Work (J) and the force component along x (N), which may vary with position.','İş (J) ve konuma göre değişebilen x doğrultusundaki kuvvet bileşeni (N).'],
 ['xᵢ, x𝒻, dx','Initial and final x-positions, and an infinitesimal signed step in x. Reversing the limits reverses the sign.','Başlangıç ve bitiş x konumları ve sonsuz küçük işaretli x adımı. Sınırlar yer değiştirirse işaret tersine döner.'],
 ['F⃗, dr⃗','Force vector and an infinitesimal displacement along the actual path. Their dot product keeps only the force component along the step.','Kuvvet vektörü ve gerçek yol boyunca sonsuz küçük yer değiştirme. Skaler çarpım kuvvetin o adıma paralel bileşenini alır.']]],
 '7-3': [[m`∑ W = ΔK = ${half} m (${power(sub('v','f'))} − ${power(sub('v','i'))})`,m`${sub('d','stop')} = ${frac(power(sub('v','i')),m`2 ${sub('μ','k')} g`)}`],[
 ['ΣW, ΔK','Total work of all forces and final minus initial kinetic energy, both in joules.','Tüm kuvvetlerin toplam işi ve son kinetik enerjiden ilkinin çıkarılması. İkisi de joule cinsindendir.'],
 ['m, vᵢ, v𝒻','Mass (kg), initial speed, and final speed (m/s).','Kütle (kg), ilk sürat ve son sürat (m/s).'],
 ['dstop, μₖ, g','Stopping distance (m) on a level surface when kinetic friction alone does work, kinetic friction coefficient, and gravitational acceleration magnitude.','Düz zeminde yalnızca kinetik sürtünme iş yaptığında durma mesafesi (m), kinetik sürtünme katsayısı ve yerçekimi ivmesinin büyüklüğü.']]],
 '7-4': [[m`${sub('F','pull')} = ${fraction('m g','n')}`,m`${sub('d','rope')} = n h`,m`${sub('W','in')} = m g h`],[
 ['Fpull, m, g, n','Pull force (N) at constant speed, lifted mass (kg), gravity magnitude, and the number of vertical rope segments supporting the ideal moving load.','Sabit süratte çekme kuvveti (N), kaldırılan kütle (kg), yerçekimi ivmesinin büyüklüğü ve ideal hareketli yükü destekleyen düşey ip parçası sayısı.'],
 ['drope, h','Distance the free end moves and the height gained by the load (m).','Serbest ucun çekildiği mesafe ve yükün yükseldiği yükseklik (m).'],
 ['Win','Input work (J). At constant speed with an ideal pulley it equals the gain in gravitational potential energy.','Giriş işi (J). İdeal makarada sabit süratte kütleçekim potansiyel enerjisindeki artışa eşittir.']]],
 '7-5': [[m`${sub('P','avg')} = ${fraction('W','Δt')}`,m`P = ${fraction('dW','dt')} = ${vec('F')} · ${vec('v')}`,m`η = ${frac(sub('P','out'),sub('P','in'))}`],[
 ['Pavg, P, W, Δt','Average power and instantaneous power (watts), work (joules), and elapsed time (seconds). The derivative dW/dt is the rate of doing work at an instant.','Ortalama ve anlık güç (watt), iş (joule) ve geçen süre (saniye). dW/dt türevi bir andaki iş yapma hızını verir.'],
 ['F⃗, v⃗','Force vector (N) and instantaneous velocity of its point of application (m/s).','Kuvvet vektörü (N) ve uygulama noktasının anlık hız vektörü (m/s).'],
 ['η, Pout, Pin','Efficiency (a dimensionless fraction), useful output power, and input power.','Verim (boyutsuz oran), yararlı çıkış gücü ve giriş gücü.']]],
 '8-1': [[m`ΔU = − ${sub('W','c')}`,m`${sub('K','i')} + ${sub('U','i')} + ${sub('W','nc')} = ${sub('K','f')} + ${sub('U','f')}`],[
 ['ΔU, Wc','Change in potential energy and work done by the corresponding conservative force (J). They have opposite signs.','Potansiyel enerji değişimi ve ilgili korunumlu kuvvetin yaptığı iş (J). İşaretleri birbirine zıttır.'],
 ['K, U, i, f','Kinetic and potential energy (J). Subscripts i and f mark initial and final states.','Kinetik ve potansiyel enerji (J). i ve f alt indisleri ilk ve son durumu gösterir.'],
 ['Wnc','Work by forces excluded from the potential energy (J). Sliding friction on a block moving over a fixed floor contributes negative work.','Potansiyel enerjiye dahil edilmeyen kuvvetlerin yaptığı iş (J). Sabit zeminde kayan bloğa sürtünme negatif iş yapar.']]],
 '8-2': [[m`${sub('F','x')} = − ${fraction('dU','dx')}`,m`${vec('F')} = − ∇U`],[
 ['Fₓ, F⃗','Force component along x and full force vector (N).','Kuvvetin x bileşeni ve tam kuvvet vektörü (N).'],
 ['U, x, dU/dx','Potential energy (J), position (m), and local slope of the potential energy curve (J/m).','Potansiyel enerji (J), konum (m) ve potansiyel enerji eğrisinin yerel eğimi (J/m).'],
 ['∇U','Gradient, the vector of spatial derivatives of U. The minus sign makes force point toward decreasing potential.','U’nun konuma göre türevlerinden oluşan gradyan vektörü. Eksi işareti kuvvetin potansiyelin azaldığı yöne doğru olduğunu gösterir.']]],
 '8-3': [[m`U = − ${fraction('G M m','r')}`,m`${sub('v','esc')} = ${root(fraction('2 G M','r'))}`,m`${sub('E','circ')} = − ${fraction('G M m','2 r')}`],[
 ['U, Ecirc','Gravitational potential energy and total mechanical energy for a circular orbit (J). Both use zero potential energy at infinity.','Kütleçekim potansiyel enerjisi ve dairesel yörüngenin toplam mekanik enerjisi (J). İkisinde de sonsuzda potansiyel sıfır alınır.'],
 ['G, M, m, r','Gravitational constant, central mass, orbiting mass (kg), and center-to-center distance (m).','Kütleçekim sabiti, merkezî kütle, yörüngedeki kütle (kg) ve merkezler arası uzaklık (m).'],
 ['vesc','Minimum escape speed at distance r (m/s) in the ideal model with negligible orbiting mass and no drag.','Yörüngedeki kütlenin ihmal edildiği, sürüklenmesiz ideal modelde r uzaklığındaki en düşük kaçış sürati (m/s).']]],
 '8-4': [[m`E = − ${fraction('G M m','2 a')}`,m`${square('v')} = G M (${fraction('2','r')} − ${fraction('1','a')})`],[
 ['E, a','Total orbital energy (J) and semimajor axis of the bound ellipse (m).','Toplam yörünge enerjisi (J) ve bağlı elipsin yarı büyük ekseni (m).'],
 ['G, M, m','Gravitational constant, central mass, and the much smaller orbiting mass (kg).','Kütleçekim sabiti, merkezî kütle ve yörüngedeki çok daha küçük kütle (kg).'],
 ['v, r','Instantaneous orbital speed (m/s) and instantaneous distance from the central body (m). r varies around an ellipse while a stays fixed in an ideal orbit.','Anlık yörünge sürati (m/s) ve merkezî cisme anlık uzaklık (m). İdeal elips boyunca r değişir, a sabit kalır.']]],
 '8-5': [[m`${sub('E','n')} ≈ − ${frac(m`13.6 eV`,square('n'))}`,m`${sub('E','ion')} = − ${sub('E','n')}`,m`${sub('E','photon')} = |ΔE|`],[
 ['Eₙ, n, eV','Energy of hydrogen level n, principal quantum number (a positive integer), and electronvolt, the energy unit. Zero corresponds to an electron and proton separated at rest.','Hidrojenin n düzeyindeki enerjisi, baş kuantum sayısı (pozitif tam sayı) ve enerji birimi elektronvolt. Sıfır, elektron ile protonun ayrı ve durgun hâline karşılık gelir.'],
 ['Eion','Positive energy needed to ionize from level n.','n düzeyinden iyonlaştırmak için gereken pozitif enerji.'],
 ['Ephoton, ΔE','Photon energy and signed energy difference between levels. The absolute value gives a positive photon energy for emission or absorption.','Foton enerjisi ve düzeyler arası işaretli enerji farkı. Mutlak değer yayılma ya da soğurulmada pozitif foton enerjisini verir.']]],
 '8-6': [[m`${sub('F','spring')} = −k x`,m`${sub('U','spring')} = ${half} k ${square('x')}`,m`${sub('x','eq')} = ${fraction('m g','k')}`],[
 ['Fspring, Uspring','Signed restoring force (N) and elastic potential energy (J). Compression and extension of equal magnitude store equal energy.','İşaretli geri çağırıcı kuvvet (N) ve esneklik potansiyel enerjisi (J). Eşit büyüklükte sıkışma ve uzama eşit enerji depolar.'],
 ['k, x','Spring stiffness (N/m) and signed deformation from the natural length (m).','Yay sabiti (N/m) ve doğal boya göre işaretli şekil değişimi (m).'],
 ['xeq, m, g','Equilibrium extension of a vertical hanging spring (m), suspended mass (kg), and gravitational acceleration magnitude.','Düşey asılı yayın denge uzaması (m), asılı kütle (kg) ve yerçekimi ivmesi büyüklüğü.']]],
 '8-7': [[m`K = E − U`,m`v = ${root(fraction('2(E−U)','m'))}`,m`${sub('F','x')} = −U′(x)`],[
 ['K, E, U','Kinetic, total, and potential energies (J). The classical particle can only access positions where E is at least U.','Kinetik, toplam ve potansiyel enerjiler (J). Klasik parçacık yalnızca E’nin U’dan küçük olmadığı konumlara erişebilir.'],
 ['v, m','Speed (m/s) and particle mass (kg). At a turning point E equals U, so speed is zero.','Sürat (m/s) ve parçacığın kütlesi (kg). Dönüş noktasında E, U’ya eşittir ve sürat sıfırdır.'],
 ['Fₓ, x, U′(x)','Force component (N), position (m), and slope of the potential curve at that position (J/m).','Kuvvet bileşeni (N), konum (m) ve potansiyel eğrisinin bu konumdaki eğimi (J/m).']]],
 '8-8': [[m`${sub('v⃗','star')} = ${sub('V⃗','planet')} + ${sub('v⃗','rel')}`,m`|${sub('v⃗','rel,in')}| = |${sub('v⃗','rel,out')}|`],[
 ['v⃗star, V⃗planet, v⃗rel','Velocity of the spacecraft in the star frame, velocity of the planet in that same frame, and velocity of the spacecraft in the planet frame. Add them as vectors.','Uzay aracının yıldıza göre hızı, gezegenin aynı referans sistemindeki hızı ve uzay aracının gezegene göre hızı. Vektörel olarak topla.'],
 ['v⃗rel,in, v⃗rel,out','Incoming and outgoing planet-relative velocity far from the planet. Their magnitudes are equal in an ideal unpowered flyby, though their directions can differ.','Gezegenden uzaktaki gelen ve giden gezegene göre hızlar. İdeal itkisiz geçişte büyüklükleri eşittir, yönleri farklı olabilir.']]]
};

export function formulaCard(id){
  const [equations, symbols] = formulas[id];
  if(id==="6-2") return ellipseLesson(equations, math);
  return '<div class="formula"><div class="equations">' +
    equations.map(math).join('') +
    '</div><div class="symbols"><h3>' + tr('What the symbols mean','Sembollerin anlamları') +
    '</h3><dl>' + symbols.map(([symbol,en,tu]) =>
      '<div><dt>' + symbol + '</dt><dd>' + tr(en,tu) + '</dd></div>'
    ).join('') + '</dl></div></div>';
}
