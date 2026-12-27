# Sources and honesty notes / المصادر وملاحظات الأمانة العلمية

Every number shown on screen comes from the source listed for that station. Every drawing is a
schematic: nothing here is a photograph, a measurement trace, or a scale-accurate illustration.
Where a station needs a teaching model (because the real system has too many variables), the model
is named and its assumptions are written out below.

كل رقم على الشاشة مصدره مذكور. كل رسم توضيحي (schematic) وليس صورة أو قياسًا حقيقيًا. وأي محطة
تحتاج نموذجًا تعليميًا مبسّطًا، النموذج وافتراضاته مكتوبة هنا.

---

## 1. Quantum tunnelling — النفق الكمي

- Claim: a particle with less energy than a barrier can cross it with a probability that falls
  exponentially with barrier width.
- Numbers: transmission computed from the rectangular-barrier result
  `T = 1 / (1 + V² sinh²(κL) / (4E(V−E)))`, `κ = √(2m(V−E))/ħ`, with `ħ²/2m = 0.0381 eV·nm²`
  for the electron. Slider ranges: width 0.1–2 nm, height 1–5 eV, energy 0.2–4.9 eV.
- The "fire 1000 particles" button is an honest Monte Carlo: each shot passes with probability T.
- Source: HyperPhysics, *Tunneling, Barrier Penetration* —
  http://hyperphysics.phy-astr.gsu.edu/hbase/quantum/barr.html
- Schematic: the wave is drawn at fixed display amplitude; the transmitted wave is floored at a
  visible 1 px so a very small amplitude can still be seen. The numbers, not the pixels, are the data.

## 2. Double slit, one electron at a time — الشقّين

- Claim: single electrons build an interference pattern; closing one slit removes it.
- Numbers: wavelength 0.02–0.12 nm (slider), slit separation d = 1 µm, slit width a = 0.2 µm,
  screen distance L = 1 m. Fringe spacing = λL/d (50 µm at λ = 0.05 nm); first fringe angle = λ/d.
- Intensity model: `I(θ) ∝ cos²(πd sinθ/λ) · sinc²(πa sinθ/λ)`; hits are sampled from that
  distribution, one dot per electron.
- Source: Tonomura, Endo, Matsuda, Kawasaki & Ezawa, *Demonstration of single-electron buildup of
  an interference pattern*, Am. J. Phys. 57, 117 (1989) — https://doi.org/10.1119/1.16104
- Schematic: angles are magnified enormously to fit a screen; the dot colours are display only.

## 3. Time dilation — تمدّد الزمن

- Claim: a moving light clock ticks slower by γ = 1/√(1−v²/c²).
- Numbers: v from 0 to 0.99c; γ shown to three decimals (γ = 7.089 at 0.99c).
- The simulation is not a formula played back: both clocks use the same photon speed, and the
  moving clock's photon has the longer diagonal path, so the tick ratio emerges from the geometry.
- Source: Encyclopaedia Britannica, *Time dilation* — https://www.britannica.com/science/time-dilation
- Schematic: one tick is drawn as one second of screen time; the canvas is not to scale.

## 4. Square–cube law and the cell — قانون المربع والمكعب

- Claim: surface grows as r², volume as r³, so a cell's demand outruns its surface; oxygen stops
  reaching the centre past roughly 100–200 µm.
- Numbers: surface = 4πr², volume = 4/3πr³, surface ÷ volume = 3/r. The chart plots r² and r³
  normalised to the slider maximum; the critical radius is set at 150 µm, inside the published
  100–200 µm range.
- Source: Vaupel & Mayer, *Hypoxia in cancer: significance and impact on clinical outcome*,
  FEBS Letters 581 (2007) — https://doi.org/10.1016/j.febslet.2007.06.018
  ("The diffusion distance of oxygen in a tissue is approximately 100–200 μm".)
- Model: supply and demand are drawn as pure r² and r³ curves; no metabolic constants are claimed.

## 5. Exponential decay and half-life — التحلّل الأُسّي

- Claim: each half-life leaves half of what remains: 5 half-lives leave 1/32 = 3.1%.
- Numbers: N = N₀·2^(−t/t½), 200 atoms drawn, time slider 0–8 half-lives, carbon-14 half-life
  5,730 years used for the "if it were carbon-14" readout.
- Each drawn atom has its own random decay time drawn from the exponential distribution, so the
  dots disappear the way real atoms do, not on a smooth curve.
- Source: Encyclopaedia Britannica, *Half-life* — https://www.britannica.com/science/half-life-radioactivity

## 6. Antibiotic resistance — مقاومة المضاد الحيوي

- Claim: a dose kills the susceptible majority and leaves the resistant minority to multiply, so
  the resistant share rises within tens of generations.
- Numbers: population starts at 1,000 susceptible + 10 resistant (≈1%); a full dose kills 99.9% of
  susceptible and 5% of resistant cells; each generation doubles both groups up to a carrying
  capacity of 3,000 cells.
- Source: WHO, *Antimicrobial resistance* fact sheet —
  https://www.who.int/news-room/fact-sheets/detail/antimicrobial-resistance
- Model (stated on screen): the kill fractions are a teaching model, not a measured strain. The
  direction of the effect is the well-established part.

## 7. Rayleigh scattering — تشتت رايلي

- Claim: air scatters short wavelengths far more than long ones (∝ 1/λ⁴), which is why the sky is
  blue and the low Sun is red.
- Numbers: 450 nm scatters ≈5.9× more than 700 nm; 465 nm scatters ≈2.96× more than 610 nm
  (the two figures shown on screen).
- Model: the sky colour is computed from three effective wavelengths (610, 550, 465 nm) with a
  scattering optical depth ∝ 1/λ⁴ and an air mass of 1/sin(elevation), then tone-mapped for
  display. It is a simplified single-layer atmosphere, not a radiative-transfer solution.
- Source: NASA Space Place, *Why Is the Sky Blue?* — https://spaceplace.nasa.gov/blue-sky/en/

## 8. Entropy — الإنتروبيا

- Claim: the one-way arrow of diffusion is statistical, not a fundamental prohibition.
- Numbers: S = k_B ln Ω with Ω = C(N, n_left); k_B = 1.380649×10⁻²³ J/K. The chance that all N
  molecules return to one side is 2^−N (1 in 10^18 at N = 60).
- The "reverse time" button flips every velocity exactly, which is why the film runs backwards;
  the text says plainly that nothing in nature does this.
- Source: NIST CODATA, *Boltzmann constant* — https://physics.nist.gov/cgi-bin/cuu/Value?k

## 9. Helium will not freeze — الهيليوم

- Claim: at ordinary pressure helium stays liquid down to absolute zero, because zero-point motion
  is stronger than the binding; about 25 atm is needed to freeze it.
- Numbers: boiling point 4.2 K at 1 atm (rises with pressure in this model), solid above ≈25 atm
  below ≈1.6 K, superfluid below 2.17 K (the lambda line).
- Source: *Helium* — "the zero point energy of the system is too high to allow freezing. Pressures
  above about 2.5 MPa (25 atm) are required to freeze it." — https://en.wikipedia.org/wiki/Helium
  (statement traced to the standard helium literature; the phase diagram drawn here is simplified).
- Model: the phase boundaries are drawn as straight-line approximations of the real curves.

## 10. Venus, Mercury and the greenhouse — الزهرة والاحتباس الحراري

- Claim: Venus is hotter than Mercury although it is farther from the Sun, because its atmosphere
  traps heat.
- Numbers: T_eq = [(S(1−A)) / 4σ]^(1/4), S = 1361 W/m² / d², A = 0.77 for Venus, σ = 5.670374419×10⁻⁸.
  At d = 0.72 AU this gives ≈226 K = −46 °C; the real mean surface temperature is 737 K = 464 °C,
  so the greenhouse term needed is ≈510 K. Mercury: d = 0.387 AU, A = 0.088, mean surface 167 °C.
- Source: NASA NSSDC planetary fact sheets —
  https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html and
  https://nssdc.gsfc.nasa.gov/planetary/factsheet/mercuryfact.html
- Model: the greenhouse slider adds a single temperature offset; it does not model the radiative
  physics of a CO₂ atmosphere. The comparison numbers are the real measured ones.

---

# Stations 11–20 — computing and networks · الحوسبة والشبكات

## 11. A hash: one way — الهاش
- Claim: a hash is a fixed-length fingerprint; one character flips about half the bits and there is no
  practical way back.
- Numbers: the demo uses FNV-1a at 32 bits so the bits can be drawn one by one; SHA-256 is 256 bits
  (shown as 2^256 on screen). The "try to reverse" button brute-forces the first 16 bits and reports
  the real number of attempts, which is why the full 256-bit search is out of reach.
- Source: NIST FIPS 180-4, Secure Hash Standard — https://csrc.nist.gov/pubs/fips/180-4/upd1/final

## 12. Packets arrive scrambled — الرزم
- Claim: order is not guaranteed; sequence numbers rebuild it, loss is repaired by resending.
- Numbers: 7 packets carrying "ICT-LAB", a jitter slider that reorders arrival, and an optional 18%
  loss rate. The reorder counter counts arrivals that come in below the highest sequence seen.
- Source: RFC 9293 (TCP) — https://www.rfc-editor.org/rfc/rfc9293

## 13. Key exchange — تبادل المفتاح
- Claim: two sides reach a shared secret without ever sending it.
- Numbers: p = 23, g = 5 (small on purpose so the arithmetic is checkable by hand); the two private
  numbers are sliders. Real deployments use 2048-bit primes.
- Source: RFC 2631, Diffie-Hellman Key Agreement Method — https://www.rfc-editor.org/rfc/rfc2631

## 14. Caching — الكاش
- Claim: average latency = hit rate × cache latency + (1 − hit rate) × origin latency.
- Numbers: cache 1 ms, origin 5–200 ms (slider). At 90% hit with a 50 ms origin the average is 5 ms.
- Source: latency numbers (memory ≈ 0.1 µs, disk ≈ 100 µs, network ms) —
  https://gist.github.com/jboner/2841832
- Model: one cache tier and one origin; real systems have several tiers.

## 15. Birthday paradox — مفارقة عيد الميلاد
- Claim: collisions arrive at about 1.18√N, not at N/2.
- Numbers: P = 1 − e^(−n²/2N); 8-bit space collides around 20 items, 32-bit around 77,000,
  64-bit around 5 billion, SHA-256 at about 2^128.
- Source: https://en.wikipedia.org/wiki/Birthday_problem

## 16. Binary search — البحث الثنائي
- Claim: sorted data can be searched in about log₂(n) steps.
- Numbers: 10 to 10^9 items; the step count is ⌈log₂ n⌉ + 1 against n/2 for a linear scan
  (a billion items: 30 steps against 500 million).
- Source: https://en.wikipedia.org/wiki/Binary_search_algorithm

## 17. Queue is not a stack — الطابور والمكدّس
- Claim: same items, opposite exit order.
- Numbers: up to 10 items, with the exit order printed as it happens.
- Source: https://en.wikipedia.org/wiki/Stack_(abstract_data_type)

## 18. Latency is not bandwidth — الكمون وعرض النطاق
- Claim: total time = size ÷ bandwidth + requests × RTT.
- Numbers: file 1 KB to 1 GB, bandwidth 1–1000 Mbps, RTT 1–300 ms, 1–1000 requests.
- Source: https://en.wikipedia.org/wiki/Bandwidth-delay_product
- Model: requests are sequential, with no pipelining or connection reuse.

## 19. DNS — رحلة الاسم
- Claim: a name is resolved through a chain of queries, and the cache collapses the chain.
- Numbers: hop latencies 0.2 / 18 / 42 / 34 / 27 ms, total ≈ 121 ms uncached against 0.2 ms cached.
- Source: RFC 1034 — https://www.rfc-editor.org/rfc/rfc1034
- Model: five hops with fixed latencies; real resolvers vary and cache at every level.

## 20. Parity and CRC — اكتشاف الخطأ
- Claim: a parity bit catches odd numbers of flipped bits only; a CRC catches bursts.
- Numbers: a real CRC-8 (polynomial 0x07) over the byte; CRC-32 in practice catches every burst up to
  32 bits, with a 1 in 2^32 chance for random corruption.
- Source: https://en.wikipedia.org/wiki/Cyclic_redundancy_check

## 21. Relativistic Doppler — تباطؤ الموجات
- Claim: motion shifts the observed frequency; approaching bunches crests, receding stretches them.
- Numbers: rest 550 nm; at 0.3c the observed wavelength is 750 nm and z = 0.363; at 0.5c the wavelength
  grows by 1.73; at 0.9c by 4.36.
- Source: https://en.wikipedia.org/wiki/Relativistic_Doppler_effect
- Model: a receding source only (positive speed always reddens); the colour swatch is an approximation of
  the visible spectrum and the wavefronts are drawn schematically.

## 22. Pendulum — البندول
- Claim: the period depends on length and gravity alone, not on the bob mass.
- Numbers: T = 2π√(L/g); 1 m on Earth gives 2.006 s; the Moon (g = 1.62) is 2.46 times slower; the
  small-angle approximation is within 0.4% at 15° and 4% at 45°.
- Source: https://en.wikipedia.org/wiki/Pendulum
- Model: the animation integrates the full nonlinear equation, so large amplitudes visibly drift from
  the 2π√(L/g) figure.

## 23. Projectile with drag — الرمية
- Claim: the vacuum formula R = v²sin(2θ)/g overstates the range; drag shortens it and lowers the best angle.
- Numbers: 25 m/s at 45° gives 64 m in vacuum, 16.0 m peak and 3.62 s of flight.
- Source: https://en.wikipedia.org/wiki/Projectile_motion
- Model: quadratic drag with k = 0.0016 m⁻¹ chosen to behave like a ball; it is a teaching value, not a
  measured coefficient for a specific object. No spin, wind or altitude effects.

## 24. Refraction and total internal reflection — انكسار الضوء
- Claim: n₁sinθ₁ = n₂sinθ₂; past the critical angle no light leaves the denser medium.
- Numbers: air 1.00, water 1.333, glass 1.5, diamond 2.42; critical angles 48.6°, 41.8°, 24.4°.
- Source: https://en.wikipedia.org/wiki/Snell%27s_law
- Model: a single ray with no partial reflection strength (the reflected ray is drawn at fixed opacity).

## 25. Blackbody and Wien's law — الجسم الأسود
- Claim: the peak wavelength falls as 1/T, which is why hot objects change colour as they heat.
- Numbers: b = 2.897771955×10⁻³ m·K; the Sun at 5772 K peaks at 502 nm; a body at 310 K peaks at 9.35 µm;
  total power ∝ T⁴.
- Source: https://en.wikipedia.org/wiki/Wien%27s_displacement_law
- Model: the plotted curve is Planck's law normalised to its own peak (shape correct, absolute radiance not
  to scale); the colour swatch approximates the visible spectrum.

## 26. Photoelectric effect — التأثير الكهروضوئي
- Claim: photon energy sets whether electrons leave; brightness only sets how many.
- Numbers: E(eV) = 1240/λ(nm); work functions caesium 2.1, zinc 4.3, silver 4.7 eV; zinc's threshold is
  288 nm; 650 nm red light carries 1.91 eV.
- Source: https://en.wikipedia.org/wiki/Photoelectric_effect
- Model: the escaping electrons are drawn schematically; the kinetic energies shown are the maximum values.

## 27. Standing waves on a string — الموجات الواقفة
- Claim: a string fixed at both ends vibrates only at multiples of f₁ = v/2L.
- Numbers: v = √(T/μ); a 65 cm guitar string at 4.5 g/m and 70 N gives 125 m/s and a 96 Hz fundamental.
- Source: https://en.wikipedia.org/wiki/Standing_wave
- Model: an ideal lossless string with perfect nodes; no stiffness, damping or bridge coupling.

## 28. RC discharge — تفريغ المكثّف
- Claim: the voltage decays exponentially with time constant τ = RC.
- Numbers: 36.8% left after τ, 4.98% after 3τ, 0.67% after 5τ; 10 kΩ with 100 µF is exactly 1.00 s.
- Source: https://en.wikipedia.org/wiki/RC_circuit
- Model: an ideal capacitor and resistor with no leakage or internal resistance; the circuit drawing is a
  schematic, not a wiring diagram.

## 29. Collisions — التصادمات
- Claim: momentum is conserved in every collision; kinetic energy only in an elastic one.
- Numbers: elastic v₁′ = (m₁−m₂)/(m₁+m₂)·v₁, v₂′ = 2m₁/(m₁+m₂)·v₁; sticking v = m₁v₁/(m₁+m₂); the energy
  lost is ½·(m₁m₂/(m₁+m₂))·v₁². Equal masses at 4.0 m/s: the first stops, the second leaves at 4.0 m/s.
- Source: https://en.wikipedia.org/wiki/Elastic_collision
- Model: point masses on a frictionless line, no rotation or deformation; the second ball starts at rest.

## 30. Latent heat — الحرارة الكامنة
- Claim: temperature holds still while a substance changes state, even though energy keeps entering.
- Numbers: c(ice) 2.09, c(water) 4.18, c(steam) 2.01 kJ/kg·K; fusion 334 kJ/kg; vaporisation 2257 kJ/kg,
  which is 6.8 times the melting energy.
- Source: https://en.wikipedia.org/wiki/Latent_heat
- Model: constant specific heats and standard pressure; no supercooling, dissolved air or container losses.

## 31. The mole — المول
- Claim: moles = mass ÷ molar mass, and one mole is 6.02214076×10²³ particles of any substance.
- Numbers: N_A exact since the 2019 SI redefinition; molar masses H₂O 18.015, CO₂ 44.01, NaCl 58.44, Au 196.97 g/mol.
- Source: https://en.wikipedia.org/wiki/Avogadro_constant
- Model: the beaker fill and the log bars are schematic illustrations of the count, not to scale.

## 32. pH — الأس الهيدروجيني
- Claim: pH = −log[H⁺], so one unit is a factor of ten in concentration.
- Numbers: neutral water [H⁺] = 10⁻⁷ at 25 °C; acetic acid Ka = 1.8×10⁻⁵; weak-acid [H⁺] solved from
  x²/(C−x) = Ka.
- Source: https://en.wikipedia.org/wiki/PH
- Model: 25 °C, ideal solutions, no activity coefficients; the colour band is a teaching approximation of
  universal indicator, not a measured colour chart.

## 33. Arrhenius rate — سرعة التفاعل
- Claim: rate constant k = A·e^(−Ea/RT), so temperature acts exponentially.
- Numbers: R = 8.314 J/mol·K; Ea 75 kJ/mol gives Q₁₀ = 3.4 (20 → 30 °C).
- Source: https://en.wikipedia.org/wiki/Arrhenius_equation
- Model: the pre-exponential factor A is cancelled out by plotting the rate relative to 20 °C.

## 34. Equilibrium and Le Chatelier — الاتزان
- Claim: K = [B]/[A] fixes the equilibrium ratio; temperature is what changes K itself.
- Numbers: K = 1 is 50% B, K = 4 is 80% B; the shift with temperature follows a van ’t Hoff form.
- Source: https://en.wikipedia.org/wiki/Le_Chatelier%27s_principle
- Model: a single A ⇌ B step with ideal solutions and no activity coefficients; the temperature factor is
  a schematic ×0.55 or ×1.8 per 50 K, chosen for teaching, not fitted to a named reaction.

## 35. Electrolysis — قانون فاراداي
- Claim: mass deposited = (I·t/F)·(M/z), so charge counts electrons and atoms.
- Numbers: F = 96,485 C/mol; 1 A for 1 h gives 4.02 g Ag, 1.19 g Cu, 0.335 g Al.
- Source: https://en.wikipedia.org/wiki/Faraday%27s_laws_of_electrolysis
- Model: 100% current efficiency; real cells lose some charge to side reactions.

## 36. Periodic trends — الجدول الدوري
- Claim: radius falls and ionisation energy rises across a period; both reverse down a group.
- Numbers: covalent radii (pm) and first ionisation energies (kJ/mol), H 53/1312, Li 167/520, C 77/1086,
  F 71/1681, Na 190/496, Cl 79/1251, K 243/419, for elements 1–20.
- Source: https://en.wikipedia.org/wiki/Periodic_trends
- Model: one radius definition (covalent) and first ionisation only; the scatter plot is schematic, the
  numbers are the published values.

## 37. Solubility — الذوبانية
- Claim: each temperature has a maximum, and the excess settles out.
- Numbers: KNO₃ in 100 g water: 13.3 g at 0 °C, 31.6 at 20, 63.9 at 40, 110 at 60, 169 at 80, 246 at 100.
- Source: https://en.wikipedia.org/wiki/Potassium_nitrate
- Model: linear interpolation between the six table points; no pressure or impurity effects.

## 38. Ideal gas law — الغاز المثالي
- Claim: PV = nRT ties four quantities; equal moles at equal T and V give equal pressure.
- Numbers: R = 0.08206 L·atm/mol·K; 1 mol in 22.4 L at 273 K is 1.00 atm, and 373 K raises it to 1.37 atm.
- Source: https://en.wikipedia.org/wiki/Ideal_gas_law
- Model: an ideal gas; real gases deviate near condensation and at high pressure.

## 39. Electronegativity and polarity — القطبية
- Claim: the ΔEN gap places a bond on a spectrum from nonpolar to ionic.
- Numbers: Pauling values H 2.20, C 2.55, N 3.04, O 3.44, Cl 3.16, Na 0.93, K 0.82; ionic character
  ≈ 1 − e^(−0.25ΔEN²), about 20% for H–Cl and 71% for Na–Cl.
- Source: https://en.wikipedia.org/wiki/Electronegativity
- Model: Pauling scale and the Pauling ionic-character approximation; bond lengths and angles are drawn
  schematically, not to scale.

## 40. Isomers — الأيزومرات
- Claim: the same formula can have different shapes, and branching lowers the boiling point.
- Numbers: C₄H₁₀ −0.5 / −11.7 °C; C₅H₁₂ 36.1 / 27.8 / 9.5 °C; C₆H₁₄ 68.7 / 49.7 °C.
- Source: https://en.wikipedia.org/wiki/Structural_isomer
- Model: skeletal structures are schematic zigzags, not computed 3-D geometry.

## 41. Enzymes — الإنزيمات
- Claim: enzyme rate follows v = Vmax[S]/(Km+[S]) and saturates.
- Numbers: Km is the substrate concentration at half Vmax; hexokinase around 0.1 mM, glucokinase around 10 mM;
  the rate reaches 90% of Vmax at [S] = 9 times Km.
- Source: https://en.wikipedia.org/wiki/Michaelis%E2%80%93Menten_kinetics
- Model: a single-substrate, steady-state enzyme with no inhibition or cooperativity.

## 42. Diffusion — الانتشار
- Claim: flux is proportional to area and concentration difference and inversely to thickness.
- Numbers: J = D A dC/dx with glucose in water D about 6.7e-10 m2/s; crossing time about L2/2D, so 10 um is
  0.075 s, 1 mm is 750 s and 1 cm is about 21 hours.
- Source: https://en.wikipedia.org/wiki/Fick%27s_laws_of_diffusion
- Model: one-dimensional steady-state diffusion with a constant D; the barrier width is drawn on a log scale.

## 43. Photosynthesis light response — البناء الضوئي
- Claim: photosynthesis rises with light and then plateaus; net = gross minus respiration.
- Numbers: P = Pmax I/(I + Ik); shade plants saturate at 200-400 umol/m2/s, sun plants at 1500-2000;
  compensation points of 10-30 umol/m2/s in shade plants.
- Source: https://en.wikipedia.org/wiki/Photosynthetic_irradiance
- Model: a rectangular hyperbola with no photoinhibition at very high light and no CO2 or temperature limit.

## 44. Population growth — النمو السكاني
- Claim: unchecked growth is exponential; a resource limit bends it into a logistic S-curve.
- Numbers: doubling time ln2/r, 6.9 years at r = 0.1; dN/dt = rN(1 - N/K); bacteria dividing every 20 minutes
  would reach 2^72, about 4.7e21, in a day.
- Source: https://en.wikipedia.org/wiki/Logistic_function
- Model: constant r and K with no age structure, migration, time lag or stochasticity.

## 45. Genetics and Punnett squares — الوراثة
- Claim: a monohybrid cross gives 1:2:1 genotypes and 3:1 phenotypes.
- Numbers: Aa x Aa gives 25% AA, 50% Aa, 25% aa; Aa x aa gives 50% affected; cystic fibrosis allele
  frequency q about 0.02, so carrier risk about 1 in 25.
- Source: https://en.wikipedia.org/wiki/Punnett_square
- Model: one autosomal gene with complete dominance, independent assortment and no mutation.

## 46. Exchange surfaces — أسطح التبادل
- Claim: the surface-to-volume ratio falls as 6/a for a cube, and folding restores area without volume.
- Numbers: a 10 um cell has 0.6 per um, a 100 um cell 0.06; human lungs: 480 million alveoli of
  200-300 um giving 50-75 m2; small intestine about 30 m2.
- Source: https://en.wikipedia.org/wiki/Surface-area-to-volume_ratio
- Model: the cell is treated as a cube and the fold factor is a multiplier, not a measured anatomy.

## 47. Osmosis and water potential — الأسموزية
- Claim: water moves toward lower water potential, psi = psis + psip, with psis = -iCRT.
- Numbers: R = 0.00831 MPa L/mol K at 298 K; 0.5 M sucrose gives psis = -1.24 MPa; human blood about
  -0.75 MPa; 0.9% saline is used for drips.
- Source: https://en.wikipedia.org/wiki/Water_potential
- Model: an ideal solution with no matric potential; the cell is treated as pure water inside so the
  direction shown is set by the outside solution.

## 48. Cardiac output — نتاج القلب
- Claim: cardiac output is heart rate times stroke volume.
- Numbers: at rest 60-80 bpm times 60-80 mL gives 4.9-6.4 L/min against about 5 L of blood; at hard effort
  180 times 130 mL is 23 L/min; systole about 0.3 s and diastole about 0.5 s at 70 bpm.
- Source: https://en.wikipedia.org/wiki/Cardiac_output
- Model: stroke volume is set independently by the slider, so the fall in filling time at high rates is
  described but not computed; the heart drawing is schematic.

## 49. Food webs and the 10% rule — السلسلة الغذائية
- Claim: only about 10% of the energy at one trophic level becomes biomass at the next.
- Numbers: 10,000 kJ of grass supports 1,000 kJ of grazers, 100 of frogs, 10 of snakes and 1 of hawk;
  efficiency in nature is roughly 5-20%.
- Source: https://en.wikipedia.org/wiki/Ecological_efficiency
- Model: a single linear chain with a constant efficiency; real webs branch and efficiency varies by
  organism and season.

## 50. Natural selection — الانتخاب الطبيعي
- Claim: selection against a recessive homozygote lowers q each generation, slowly once q is small.
- Numbers: q' = q(1 - sq)/(1 - sq^2); at s = 0.5 and q = 0.5, q falls to 0.33 in one generation; a rare
  recessive (q = 0.01) hides mostly in carriers (2pq).
- Source: https://en.wikipedia.org/wiki/Natural_selection
- Model: a teaching model with no mutation, no gene flow, no selection on carriers and no genetic drift.

## Batch 4 note
Stations 41-50 are biology. Wherever a number is a modelling choice rather than a measurement it is
labelled on screen (station 46 fold factor, station 48 stroke volume, station 49 constant efficiency,
station 50 selection without mutation or drift).

## 51. Compound interest — الفايدة المركبة
- Claim: compounding makes money grow on a curve, and a sum doubles in a fixed number of years.
- Numbers: A = P(1 + r/n)^(nt); continuous A = P e^(rt); doubling time ln2/ln(1+r), about 72/r percent.
  Worked: 10,000 at 7% for 20 years = 38,697 compounded yearly, 24,000 with simple interest.
- Source: https://en.wikipedia.org/wiki/Compound_interest
- Model: a constant rate with no tax, inflation or fees.

## 52. Normal distribution and z-scores — التوزيع الطبيعي
- Claim: dividing by sigma turns any value into a position in the distribution.
- Numbers: density (1/(sigma sqrt(2 pi))) e^(-(x-mu)^2/(2 sigma^2)); 68.3 / 95.4 / 99.7% within
  1, 2 and 3 sigma; z = 1.96 leaves a 2.5% tail; adult men in Egypt about 170 cm, sigma 7 cm.
- Source: https://en.wikipedia.org/wiki/Normal_distribution
- Model: Phi(z) uses the Abramowitz-Stegun 26.2.17 approximation, error below 7.5e-8.

## 53. Bayes and base rates — بايز والمعدلات الأساسية
- Claim: when a condition is rare, most positive tests are false alarms.
- Numbers: P(disease|positive) = P(pos|disease)P(disease) / P(pos). At 1% prevalence, 99% sensitivity
  and a 5% false-positive rate, 99 of 594 positives are true, 16.7%.
- Source: https://en.wikipedia.org/wiki/Base_rate_fallacy
- Model: a single test with independent errors; no confirmatory second test.

## 54. Primes and the sieve — الأعداد الأولية
- Claim: sieving multiples leaves the primes, and their density falls like 1/ln(N).
- Numbers: pi(100) = 25, pi(200) = 46, pi(1,000) = 168, pi(10,000) = 1,229; sieving to N needs only
  primes up to sqrt(N); the largest known prime is 2^136,279,841 - 1 (2024).
- Source: https://en.wikipedia.org/wiki/Sieve_of_Eratosthenes
- Model: primality is tested by trial division; the display stops at N = 400.

## 55. Derivatives as slopes — المشتقة
- Claim: the derivative is the limit of a secant slope, and the error falls with h.
- Numbers: f'(x) = lim [f(x+h)-f(x)]/h; x^2 gives 2x, sin gives cos, e^x gives e^x; at x = 3 the slope of
  x^2 is 6.
- Source: https://en.wikipedia.org/wiki/Derivative
- Model: one-sided difference quotient with a visible finite h; no symbolic differentiation on screen.

## 56. Integrals as areas — التكامل
- Claim: a definite integral is the limit of summed rectangle areas.
- Numbers: midpoint rule; int_0^1 x^2 dx = 1/3; int_0^pi sin = 2; int_0^3 e^-x = 1 - e^-3 = 0.9502; error
  falls like 1/n^2.
- Source: https://en.wikipedia.org/wiki/Integral
- Model: midpoint Riemann sums only; no Simpson rule and no improper integrals.

## 57. Monty Hall — مونتي هول
- Claim: switching doors wins 2/3 of the time, staying 1/3.
- Numbers: first pick 1/3, the other two doors 2/3; the host's reveal moves that 2/3 onto one door;
  20,000 simulated rounds give 66.7% for switching. Marilyn vos Savant, Parade, 1990.
- Source: https://en.wikipedia.org/wiki/Monty_Hall_problem
- Model: the host always opens an empty door and never the contestant's; three doors only.

## 58. Benford's law — قانون بنفورد
- Claim: leading digits follow log10(1 + 1/d) for quantities that span decades.
- Numbers: 30.1, 17.6, 12.5, 9.7, 7.9, 6.7, 5.8, 5.1, 4.6 per cent for digits 1 to 9.
- Source: https://en.wikipedia.org/wiki/Benford%27s_law
- Model: the "natural" sample is log-uniform over 1 to 10^6 from a seeded generator; the "evenly spread"
  sample is uniform over 1 to 999. Real datasets deviate from both.

## 59. Logarithmic scales — المقاييس اللوغاريتمية
- Claim: equal steps on a log scale are multiplying factors, not additions.
- Numbers: dB = 10 log10(P/P0) for power and 20 log10 for amplitude; Richter steps are x10 in amplitude
  and x31.6 (10^1.5) in energy; pH = -log10[H+], so pH 3 is 10,000 times more acidic than pH 7.
- Source: https://en.wikipedia.org/wiki/Logarithmic_scale
- Model: idealised scales; the dB figure is a free-field power ratio with no weighting curve.

## 60. Permutations and combinations — التباديل والتوافيق
- Claim: counting order multiplies the number of arrangements by r!.
- Numbers: nPr = n!/(n-r)!, nCr = n!/(r!(n-r)!); C(49,6) = 13,983,816; a 4-digit PIN has 10^4 = 10,000;
  26^8 is about 2.1e11; C(16,11) = 4,368 against P(16,11) about 1.6e10.
- Source: https://en.wikipedia.org/wiki/Combination
- Model: sampling without replacement; no repetition allowed.

## Batch 5 note
Stations 51-60 are maths and probability. Every model choice is stated on screen: the midpoint rule in 56,
the three-door host in 57, the seeded generators in 58, idealised scales in 59 and sampling without
replacement in 60.

## 61. Seasons and axial tilt — الفصول
- Claim: seasons come from the 23.44° tilt, not from distance.
- Numbers: declination = asin(sin e sin L); noon elevation 90 - |lat - decl|; day length from cos H = -tan(lat)tan(decl);
  Cairo 30.05 N gets 83.4 deg in June and 36.5 deg in December, 14 h and 10 h of daylight.
- Source: https://en.wikipedia.org/wiki/Declination_of_the_Sun
- Model: a circular orbit with the solstices fixed at days 172 and 355; no equation of time.

## 62. Moon phases and tides — أطوار القمر
- Claim: phase follows the Moon's angle to the Sun; tides peak at new and full moon.
- Numbers: synodic month 29.53 days, sidereal 27.32; illuminated fraction (1 - cos(2 pi t/29.53))/2;
  spring tides about 20% above average, neaps about 20% below.
- Source: https://en.wikipedia.org/wiki/Lunar_phase
- Model: a circular lunar orbit; the 20% tide figure is illustrative, real ranges vary with coastline.

## 63. Escape velocity — سرعة الإفلات
- Claim: a gas stays when escape velocity beats molecular speed by roughly six to ten times.
- Numbers: v = sqrt(2GM/R): Earth 11.2 km/s, Moon 2.38, Mars 5.03, Jupiter 59.5; v_rms = sqrt(3RT/M),
  hydrogen 1.93 km/s at 300 K, nitrogen 0.52, oxygen 0.48.
- Source: https://en.wikipedia.org/wiki/Escape_velocity
- Model: thermal (Jeans) escape with a single rule of thumb; no photochemical or impact loss.

## 64. Kepler orbits — مدارات كبلر
- Claim: T^2 = a^3, and a planet moves faster near the Sun.
- Numbers: Mercury a = 0.387 gives T = 0.24 yr; Jupiter 5.20 gives 11.9; Neptune 30.07 gives 165;
  speed ratio perihelion/aphelion = (1+e)/(1-e).
- Source: https://en.wikipedia.org/wiki/Kepler%27s_laws_of_planetary_motion
- Model: a two-body ellipse with the Sun fixed at a focus; no perturbations.

## 65. Solar system scale — مقياس المجموعة الشمسية
- Claim: distances dominate; planet sizes are negligible beside them.
- Numbers: 1 AU = 149.6 million km; light takes 8.3 min to Earth and 4.2 h to Neptune; at 1 cm for Earth the
  Sun is 118 m away and 1.1 m across; Proxima Centauri is 268,000 AU.
- Source: https://en.wikipedia.org/wiki/Astronomical_unit
- Model: mean circular orbits; the ruler is logarithmic.

## 66. Earthquakes and seismic moment — الزلازل
- Claim: years of slow slip accumulate into seconds of release, and magnitude climbs fast.
- Numbers: M0 = mu A D with mu = 30 GPa; Mw = (2/3)(log10 M0 - 9.1); a 100 km by 15 km fault with 3 m of
  slip gives M0 = 1.35e20 and Mw about 7.3; San Andreas moves about 34 mm/yr.
- Source: https://en.wikipedia.org/wiki/Seismic_moment
- Model: one rectangular fault with uniform slip and a fixed shear modulus; no rupture dynamics.

## 67. Atmospheric pressure — الضغط الجوي
- Claim: pressure falls exponentially, and boiling point follows pressure.
- Numbers: p = 101.325 e^(-h/8400) kPa; half of sea level at 5.5 km; Everest 8,849 m gives about 33 kPa and a
  boiling point of 71 C.
- Source: https://en.wikipedia.org/wiki/Barometric_formula
- Model: an isothermal 15 C atmosphere; a real sounding differs by a few per cent.

## 68. Greenhouse energy balance — الاحتباس الحراري
- Claim: without greenhouse gases Earth would sit at -18 C; the gases add 33 degrees.
- Numbers: T = ((S(1-a)/4)/sigma)^(1/4) with S = 1361 W/m2, a = 0.3, sigma = 5.67e-8, giving 255 K; the surface
  is 288 K; 3.2 W/m2 of forcing is about 1 C; doubling CO2 adds about 3.7 W/m2.
- Source: https://en.wikipedia.org/wiki/Planetary_energy_budget
- Model: a single-layer balance with a linear forcing-to-temperature conversion and no feedbacks.

## 69. Magnitude and distance — القدر والمسافة
- Claim: apparent brightness mixes luminosity with distance; absolute magnitude removes distance.
- Numbers: one magnitude is x2.512 (10^0.4), five is x100; m - M = 5 log10(d) - 5; d = 1/p with p in
  arcseconds; the Sun has m = -26.7 and M = 4.8; Sirius M = 1.4 at 2.64 pc.
- Source: https://en.wikipedia.org/wiki/Absolute_magnitude
- Model: no extinction or reddening; distances are exact, not measured.

## 70. Deep time — الزمن الجيولوجي
- Claim: human history is a rounding error in Earth's 4.54 billion years.
- Numbers: Earth 4.54 Ga, first life about 3.5 Ga, oxygen 2.4 Ga, Cambrian 541 Ma, dinosaurs 66 Ma, modern
  humans 300 ka; compressed to 24 hours, one hour is 189 million years and humans appear at 23:59:58.
- Source: https://en.wikipedia.org/wiki/Geological_history_of_Earth
- Model: a logarithmic timeline with six anchor events; boundaries in the real time scale are still debated.

## Batch 6 note
Stations 61-70 are earth and space. Model choices are stated on screen: circular orbits in 61 and 64, an
illustrative 20% tide swing in 62, a six-to-ten-times escape rule in 63, one uniform fault in 66, an
isothermal atmosphere in 67, a single-layer energy balance in 68 and a logarithmic timeline in 70.

## 71. Binary and two's complement — النظام الثنائي
- Claim: 8 bits hold -128 to 127, and the top bit carries -128 rather than a second zero.
- Numbers: weights 128/64/32/16/8/4/2/1 unsigned; -128 for the top bit in two's complement;
  00000101 = 5, 11111011 = -5; negating is flipping every bit and adding 1.
- Source: https://en.wikipedia.org/wiki/Two%27s_complement
- Model: 8-bit words only; the same rule repeats for wider words.

## 72. Floating point error — 0.1 + 0.2
- Claim: 0.1 has no exact binary form, so every addition carries a last-bit error, and the error accumulates.
- Numbers: in double, 0.1 + 0.2 = 0.30000000000000004; ten additions give 0.9999999999999999;
  a hundred additions give 9.99999999999998 (2.0e-14 off); float32 is about 1e-7 relative, a billion times coarser.
- Source: https://en.wikipedia.org/wiki/Floating-point_arithmetic
- Model: float32 is simulated by rounding every step with Math.fround; the curve plots absolute error
  against the exact decimal total, scaled to the largest error in the chosen range.

## 73. Sorting cost — تكلفة الترتيب
- Claim: comparison sorting costs about n log2 n comparisons, not n squared.
- Numbers: 1000 items need about n^2/2 = 500,000 comparisons by insertion or selection, but only
  n log2 n = 9,966 by merge sort — a factor of 50; at 10,000 items the gap is about 700.
- Source: https://en.wikipedia.org/wiki/Comparison_sort
- Model: a lower-bound estimate (log2 n! by Stirling) with constant factors ignored.

## 74. Big-O of nested loops — تعقيد الحلقات
- Claim: nesting a loop multiplies the work, and that product is what O() counts.
- Numbers: at n = 1000 a single loop runs 1e3 operations, a nested pair 1e6, a triple 1e9;
  at 300 ns per operation that is 300 µs against 0.3 s against 5 minutes.
- Source: https://en.wikipedia.org/wiki/Big_O_notation
- Model: every operation is assumed to cost the same 300 ns; real machines cache, so measured times differ.

## 75. Hashing and collisions — التجزئة والتصادم
- Claim: the load factor keys/slots sets the cost; separate chaining averages 1 + a/2 probes.
- Numbers: 200 keys into 100 slots gives load factor 2, an average of 2.0 probes, and chains of 4 in the demo.
- Source: https://en.wikipedia.org/wiki/Hash_table
- Model: multiplicative hash k x 2654435761 mod slots; a real hash mixes better and the bars even out.

## 76. TCP and TLS handshake — المصافحة
- Claim: time to first byte is the number of round trips times the round-trip time.
- Numbers: the TCP three-way handshake is 1 RTT; TLS 1.3 adds 1 RTT (2 in total), TLS 1.2 adds 2 (3 in total);
  at 40 ms RTT that is 80 ms against 120 ms; a satellite link at 450 ms RTT makes it 900 ms against 1.35 s.
- Source: https://en.wikipedia.org/wiki/Handshake_(computing)
- Model: DNS lookup and server processing are ignored; a nearby CDN hides most of the RTT.

## 77. Bandwidth-delay product — حاصل ضرب النطاق والتأخير
- Claim: the data that must be in flight to fill a link is rate times RTT, and a small window caps throughput.
- Numbers: 100 Mbit/s x 100 ms = 1.25 MB = 10 Mbit in flight; a 64 KB window therefore reaches only
  5.1 Mbit/s, 5.1% of the link; 25 Mbit/s over 200 ms with 64 KB gives 2.6 Mbit/s.
- Source: https://en.wikipedia.org/wiki/Bandwidth-delay_product
- Model: no packet loss, no window scaling, a single stream.

## 78. IP subnets and CIDR — الشبكات الفرعية
- Claim: the prefix length sets the block size; the address does not.
- Numbers: 2^(32-prefix) addresses per block: /24 = 256, /25 = 128, /26 = 64, /28 = 16, /30 = 4,
  /31 = 2 (RFC 3021); usable hosts = block minus 2 (network and broadcast) except on /31;
  192.168.0.0/16, 172.16.0.0/12 and 10.0.0.0/8 are private (RFC 1918).
- Source: https://en.wikipedia.org/wiki/Classless_Inter-Domain_Routing
- Model: IPv4 only, one block at a time, no VLSM tree.

## 79. Key size and brute force — حجم المفتاح
- Claim: every bit doubles the key space, so brute force cost is 2^bits.
- Numbers: DES at 56 bits is 7.2e16 keys and was broken in 56 hours in 1998; AES-128 is 3.4e38,
  AES-256 is 1.2e77; at 1e12 keys per second DES takes 72,058 years and AES-256 about 1e61 years,
  against a universe of 1.4e10 years.
- Source: https://en.wikipedia.org/wiki/Key_size
- Model: uniform random keys, one target, no shortcuts; an algorithm can fail long before its key space does.

## 80. Hamming distance and parity — مسافة هامنج
- Claim: the distance between valid codewords is the safety margin; a code of distance d detects d-1 errors.
- Numbers: Hamming distance is the number of 1 bits in A XOR B; one parity bit lifts the distance to 2,
  so it detects a single error and corrects none; Hamming(7,4) spends 3 parity bits to correct 1;
  ISBN-10 uses a mod-11 check digit and ECC memory uses the same idea.
- Source: https://en.wikipedia.org/wiki/Hamming_distance
- Model: single-bit errors only; real channels produce bursts, which interleaving spreads out.

## Batch 7 note
Stations 71-80 are computing and networks. Every drawing is a schematic of the arithmetic, not a screenshot
of real hardware: 72 rounds each step to simulate float32, 73-74 assume one fixed cost per operation,
75 uses a multiplicative hash, 76 ignores DNS and server time, 77 assumes no loss and no window scaling,
78 covers IPv4 blocks only, 79 assumes uniform keys and a fixed guess rate, and 80 models single-bit errors.

## 81. TCP slow start — بداية التحميل البطيئة
- Claim: the window doubles every round trip until it reaches ssthresh, then grows by one segment per round trip.
- Numbers: initial window 10 segments of 1460 bytes = 14,600 bytes (RFC 6928); ssthresh 64 KB; a 1 MB
  file at 50 ms RTT takes 16 round trips (0.8 s) with slow start against 72 round trips (3.6 s) with the
  window pinned at the initial value.
- Source: https://en.wikipedia.org/wiki/TCP_congestion_control
- Model: no loss, no delayed ACKs, one stream; a real connection also loses packets and backs off.

## 82. Routing and TTL — التوجيه و TTL
- Claim: TTL counts hops, not seconds, and stops a packet looping for ever.
- Numbers: TTL defaults 64 (Linux) and 128 (Windows); each router decrements by one; the average
  internet path is 10-15 hops; traceroute walks TTL 1, 2, 3 to reveal each hop.
- Source: https://en.wikipedia.org/wiki/Time_to_live
- Model: a straight line of routers with a fixed per-hop delay; real paths are asymmetric and queue.

## 83. UTF-8 — الحرف بياخد كام بايت
- Claim: a character costs 1 to 4 bytes and the text's size depends on the characters.
- Numbers: U+0000-U+007F one byte, U+0080-U+07FF two, up to U+FFFF three, emoji four; م is D9 85 and
  😀 is F0 9F 98 80; the demo string "Hi مرحبا 😀" is 10 characters and 18 bytes.
- Source: https://en.wikipedia.org/wiki/UTF-8
- Model: byte counts only; grapheme clusters (a letter plus its diacritics) can span several code points.

## 84. Compression and repetition — الضغط
- Claim: compression removes repetition; random data has none, so it can grow.
- Numbers: RLE stores a run as two bytes, so 24 identical bytes become 2 (12x); one random byte per run
  costs 2 bytes per byte, doubling the file; English text carries about 1-1.5 bits per character, which
  is why gzip reaches about 3:1.
- Source: https://en.wikipedia.org/wiki/Run-length_encoding
- Model: plain RLE, not gzip or a dictionary coder; the gzip ratio is quoted, not simulated.

## 85. Memory latency ladder — سلّم زمن الوصول
- Claim: the gap between cache, RAM and disk is orders of magnitude, and it shapes software design.
- Numbers: L1 1 ns, L2 4 ns, L3 15 ns, RAM 100 ns, SSD random read 16 µs, spinning disk seek 10 ms,
  network round trip 150 ms; RAM is about 160x an SSD and 100,000x a disk.
- Source: https://colin-scott.github.io/personal_website/research/interactive_latency.html
- Model: order-of-magnitude figures for 2020-era hardware; individual machines vary by 2-3x.

## 86. Recursion depth and the stack — عمق الريكيرجن
- Claim: every call frame costs memory, so recursion has a hard ceiling.
- Numbers: a frame takes 64-100 bytes, the browser stack is about 1 MB, so the practical limit is
  10,000-15,000 calls; the station uses 96 bytes and 1 MB, giving 10,922 frames.
- Source: https://en.wikipedia.org/wiki/Call_stack
- Model: a fixed frame size; real frames vary with the number and size of locals.

## 87. Cache hit rate — نسبة الإصابة
- Claim: average latency is the hit rate times cache latency plus the miss rate times origin latency.
- Numbers: with a 1 ms cache and a 100 ms origin: 50% hits give 50.5 ms, 90% give 10.9 ms, 99% give 1.99 ms.
- Source: https://en.wikipedia.org/wiki/CPU_cache
- Model: one cache level, no TTL expiry, no queueing at the origin.

## 88. RAID levels — السعة مقابل التكرار
- Claim: redundancy is paid for in capacity, and it protects against a dead disk only.
- Numbers: RAID 0 uses n disks with no protection; RAID 1 keeps half the capacity and survives one disk;
  RAID 5 loses one disk to parity and survives one; RAID 6 loses two and survives two; RAID 10 keeps half
  and survives one per mirror.
- Source: https://en.wikipedia.org/wiki/Standard_RAID_levels
- Model: 4 TB disks, equal-sized, no hot spare, no rebuild time; the drawing is a schematic of blocks.

## 89. CPU scheduling — الجدولة
- Claim: the same jobs in a different order give a different average wait.
- Numbers: bursts 8, 4, 2, 1, 3 all arriving at once: FIFO gives an average wait of 9.8 units, round robin
  with a quantum of 1 gives about 5.6, at the cost of more context switches.
- Source: https://en.wikipedia.org/wiki/Round-robin_scheduling
- Model: no arrival spread, no I/O waits, and context switches are counted rather than timed.

## 90. RSA and key strength — المفتاح العام
- Claim: key length measures the size of a number, not its strength.
- Numbers: e = 65537 needs 16 squarings and 1 multiply (17 modular operations) whatever the modulus;
  a 2048-bit key is a 617-digit number with about 112 bits of symmetric-equivalent security, and 4096 bits
  gives about 140 (NIST / keylength.com tables).
- Source: https://en.wikipedia.org/wiki/RSA_(cryptosystem)
- Model: security estimates are interpolated from published tables, not computed from GNFS; no padding
  scheme is modelled.

## Batch 8 note
Stations 81-90 are computing and networks, part three. Every drawing is a schematic of the arithmetic or
the queueing, not a capture of real hardware: 81 assumes no loss, 82 a straight path with a fixed per-hop
delay, 85 order-of-magnitude latencies, 86 a fixed frame size, 87 a single cache level, 88 equal disks with
no rebuild time, 89 no arrival spread, and 90 security estimates interpolated from published tables.

## 91. Information entropy — الإنتروبيا
- Claim: entropy measures the bits a symbol stream really needs, not the number of symbols.
- Numbers: H = -p log2 p - (1-p) log2 (1-p); a fair coin gives 1 bit, p = 0.9 gives 0.469 bit, and the
  1000-symbol lower bound is 1000H.
- Source: https://en.wikipedia.org/wiki/Entropy_(information_theory)
- Model: a two-symbol source with independent draws; real text has memory between symbols.

## 92. Fourier series — متسلسلة فورييه
- Claim: a square wave is a sum of odd harmonics, and cutting the series short overshoots the jump.
- Numbers: (4/pi) * sum sin((2k-1)x)/(2k-1); the Gibbs overshoot above the flat top is 18.8% at n = 3
  and falls toward the theoretical 8.95%.
- Source: https://en.wikipedia.org/wiki/Fourier_series , https://en.wikipedia.org/wiki/Gibbs_phenomenon
- Model: an ideal square wave with an instantaneous jump; no filtering is applied.

## 93. Chaos and the logistic map — الفوضى
- Claim: two starts almost identical stay together only until the difference is amplified past the scale.
- Numbers: x -> r x (1 - x); r = 2.8 settles on 0.643, r = 3.9 is chaotic, and a 1e-6 gap separates the
  two paths in about 25 steps.
- Source: https://en.wikipedia.org/wiki/Logistic_map
- Model: the map itself is exact; the split step depends on rounding in double precision.

## 94. Beer-Lambert law — قانون بير-لامبرت
- Claim: absorbance is linear in concentration and path length, while the light that gets through falls
  exponentially.
- Numbers: A = eps c l with eps = 15,000 L/(mol cm); 20 umol/L in a 1 cm cuvette gives A = 0.30, so 50.1%
  is transmitted and 49.9% absorbed; A = 1 means 10% gets through, A = 2 means 1%.
- Source: https://en.wikipedia.org/wiki/Beer%E2%80%93Lambert_law
- Model: a single absorbing species, no scattering, no stray light, and a monochromatic beam.

## 95. Nernst equation — معادلة نرنست
- Claim: a cell voltage falls as the products build up or the reactants dilute.
- Numbers: E = E0 - (0.0592/n) log10 Q at 25 C; the Daniell cell has E0 = 1.10 V and n = 2, so a 100-fold
  change in Q costs 59 mV.
- Source: https://en.wikipedia.org/wiki/Nernst_equation
- Model: activities approximated by concentrations, no liquid-junction potential, no overpotential.

## 96. Action potential — جهد الفعل
- Claim: a stimulus below threshold produces only a small blip; above it the spike is always the same size.
- Numbers: resting -70 mV, threshold -55 mV, peak +30 mV, hyperpolarisation -90 mV, duration 1-2 ms.
- Source: https://en.wikipedia.org/wiki/Action_potential
- Model: a simplified spike shape (not a Hodgkin-Huxley integration); the voltages are the textbook values.

## 97. Simpson's paradox — مفارقة سمبسون
- Claim: a treatment can win in every subgroup and still lose overall when the groups differ in mix.
- Numbers: 90% and 60% for A against 80% and 50% for B; with A taking 100 mild and 400 severe cases,
  A = 66% and B = 74% overall.
- Source: https://en.wikipedia.org/wiki/Simpson%27s_paradox
- Model: fixed subgroup success rates; only the allocation of severe cases changes.

## 98. Central limit theorem — نظرية الحد المركزي
- Claim: the average of a sample tends to a bell whatever the source distribution looks like, and the width
  falls as 1/sqrt(n).
- Numbers: a die has mean 3.5 and sd 1.7078; averaging 5 rolls gives a spread of 0.76, and 50 rolls 0.24.
  3000 sample means are simulated per setting.
- Source: https://en.wikipedia.org/wiki/Central_limit_theorem
- Model: independent draws; the histogram is simulated, the normal curve is the predicted one.

## 99. Markov chain steady state — الحالة المستقرة
- Claim: the long-run share depends on the transition rates, not on the starting state.
- Numbers: p = 0.2 (sun to rain) and q = 0.4 give q/(p+q) = 66.7%; each day closes a fraction 1-p-q of the
  gap, so the default reaches 1% of the steady share in 4 days.
- Source: https://en.wikipedia.org/wiki/Markov_chain
- Model: two states, constant transition probabilities, no seasonality.

## 100. Milankovitch cycles — دورات ميلانكوفيتش
- Claim: three slow orbital cycles set the summer insolation at 65 N, and that number tracks the ice ages.
- Numbers: eccentricity about 100,000 years, obliquity 41,000 years (22.1 to 24.5 degrees), precession about
  23,000 years; July insolation at 65 N averages about 480 W/m2 and moves roughly between 400 and 560.
- Source: https://en.wikipedia.org/wiki/Milankovitch_cycles
- Model: a schematic sum of three sine waves, not the real orbital solution (Laskar); the threshold for ice
  growth is a teaching choice. The drawing is labelled as a schematic.

## Batch 9 note
Stations 91-100 close the set: information entropy, Fourier series, chaos, Beer-Lambert, Nernst, the action
potential, Simpson's paradox, the central limit theorem, a Markov steady state and the Milankovitch cycles.
Every drawing is a schematic of the maths, not a capture of an instrument: 92 shows an ideal square wave,
93 is exact arithmetic on the map, 96 uses a simplified spike shape rather than a Hodgkin-Huxley run, 98 is
a simulated histogram with the predicted bell drawn over it, and 100 is a three-sine stand-in for the real
orbital solution. The station count is now 100.
