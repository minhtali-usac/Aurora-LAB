<div align="center">

<img src="assets/img/icon-192.png" alt="USAC Astronomy Club logo" width="96"> <img src="assets/img/logo-stellar.png" alt="STELLAR research group logo" width="96">

# Aurora-LAB

[Tiếng Việt](README.md) · **English**

**A virtual laboratory for atomic light and the aurora**

Pump energy into an electron, change the energy of particles raining into the upper atmosphere, put metal salts into a flame, split the light of the stars, and watch a spectrum build up in front of you.

[![Try it](https://img.shields.io/badge/Try%20it-auroralab.clbtvusac.com%2Fen-E4925A?style=for-the-badge)](https://auroralab.clbtvusac.com/en/)

[![Copyright: USAC Astronomy Club](https://img.shields.io/badge/%C2%A9-USAC%20Astronomy%20Club-lightgrey)](LICENSE)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?logo=threedotjs&logoColor=white)
![KaTeX](https://img.shields.io/badge/KaTeX-329894?logo=latex&logoColor=white)

<img src="docs/ra-mat/anh-en/03-cuc-quang-xanh-luc.png" alt="Aurora-LAB, Aurora experiment: the 557.7 nm green band at about 122 km" width="100%">

</div>

> The app is available in Vietnamese and in English: **[auroralab.clbtvusac.com/en/](https://auroralab.clbtvusac.com/en/)**. Use the VI / EN button in the header to switch.

## About

Almost everything we know about the Universe reaches us as light. A star thousands of light-years away can never be brought into a laboratory, but its light can: spread that light into a spectrum and you can read what the star is made of, how hot it is, and whether it is moving towards or away from us.

**Aurora-LAB** is developed by the **STEM & Experiential Learning in Astronomy Research Group (STELLAR) – USAC Astronomy Club** (University of Science, Vietnam National University – Ho Chi Minh City) to let learners discover for themselves how light is "read". It is a static web page: nothing to install, no account, just open it in a browser.

Its five experiments share one core idea: **every element has its own "fingerprint of light".**

1. **Atoms emit photons.** An electron can only occupy certain energy levels. When it drops from a higher level to a lower one, it emits a single photon carrying exactly the energy difference $\Delta E$, with wavelength $\lambda = hc/\Delta E$. Why does each element shine with its own set of colours?
2. **Aurora by altitude.** Electrons accelerated in the magnetosphere plunge into the upper atmosphere and excite oxygen and nitrogen. Why is the aurora green at about 100–150 km, red above 200 km, and pink-violet along its lower edge?
3. **From flame to spectroscope.** Lithium and strontium both turn a flame red, yet their spectra are completely different. How can an element be identified from its light alone?
4. **Reading starlight.** The Sun is yellow, Rigel blue-white, Betelgeuse red. What do the dark lines in a star's light reveal about how hot it is, what it is made of, and whether it is moving towards or away from us? And when a "star" is really two stars orbiting each other, how can each one be weighed from its spectrum alone?
5. **Galaxies.** Why are distant galaxies all moving away from us? And why does the edge of a galaxy rotate so fast that its visible stars and gas could never hold it together?

## Features

| | |
|---|---|
| ⚛️ **Atoms emit photons** | 10 quick-pick species (H, O, Na, Li, K, Ca, Sr, Ba, Cu, N₂⁺) and a **periodic table of spectra** with 98 elements ready to simulate: energy-level diagram, Bohr model, every transition leaves a line on the spectrum bar. Ultraviolet and infrared photons are counted separately. |
| 🌌 **Aurora by altitude** | Drag the electron energy (0.1–30 keV) and watch the glowing band rise, sink and change colour. View it as an atmospheric cross-section or from the ground. |
| 📡 **Aurora right now** | Live NOAA data: the auroral oval from the OVATION model, the Kp index, solar-wind speed and the Bz magnetic field, on a polar map or a 3D Earth. Loaded only when you ask; offline, it shows the saved copy with its time. |
| 🌍 **Sun–Earth in 3D** | Solar wind, bow shock, magnetosphere and auroral ovals in 3D, with the Earth orbiting the Sun; drag to rotate, scroll to zoom. |
| 🧪 **Measuring concentration (AAS, AES)** | In the Flame tab: measure standards, build a calibration curve, measure an unknown, dilute and calculate the concentration of 8 elements; compare absorption with emission as the flame temperature changes. |
| 🔥 **Flame and spectroscope** | 13 samples (Na, Cu, Sr, Ba, K, Li, Ca, Rb, Cs, In, Tl, Pb, B). The eyepiece view is layered: the colour the eye sees, an intensity plot, the actual lines labelled with their origin (atom or molecule) and photon energy. |
| ⭐ **Reading starlight** | The seven spectral classes O, B, A, F, G, K, M. A blackbody continuum with its Wien peak, the characteristic absorption lines (Ca II H and K, the Balmer series, He I, He II, Mg, Na D, TiO bands) and the O₂ lines of Earth's atmosphere. Drag the radial velocity (±300 km/s) to watch the lines shift by the Doppler effect in a zoom box. |
| 🌗 **Spectroscopic binaries** | Four real binary systems (Mizar A, Spica, Capella, β Aurigae) moving on their published orbits. Take spectra to measure both stars' velocities, build the two radial-velocity curves, then work out each star's mass from the velocity semi-amplitudes and the period. Change the orbital inclination $i$ to see why many binaries are so hard to detect. The two stars of β Aurigae eclipse each other: a light curve (brightness against time) appears below the velocity graph, and the learner drags the model inclination $i$ until it matches the measured points, finding $i$ for themselves and then weighing the true mass of each star. A 3D view (three.js) shows the orbits, the line of sight to Earth, the angle $i$ and velocity arrows; one click shows the system exactly as seen from Earth. |
| 🪐 **Exoplanet hunt** | Three real planets around τ Boötis, 51 Pegasi and HD 209458. Take a spectrum each night to measure the host star's radial velocity (with the scatter of real measurements), click a peak in the periodogram to find the period (watch out for aliases caused by observing only at night), drag the semi-amplitude $K$ until the sine curve fits the folded points, then work out the minimum mass $M_p \sin i$ and the semi-major axis. HD 209458 b also transits its star: fit the depth of the dip to get the planet's radius, true mass and density. A 3D view shows the star and planet orbiting their common barycentre, the line of sight from Earth, the inclination $i$ and the star's velocity; press “View from Earth” to watch HD 209458 b cross the stellar disc to scale. |
| 🌀 **Hubble's law** | Ten galaxies and galaxy clusters from 3.6 to 467 Mpc away, with distances measured from Cepheid variables, the Tully–Fisher relation and type Ia supernovae. Drag the trial velocity until the Ca II H and K template lines match the observed lines to measure the redshift, record each galaxy on the Hubble diagram, then drag $H_0$ until the line $v = H_0 D$ fits the points and estimate the Hubble time $1/H_0$. A 3D map places the galaxies in their true sky directions and at their true distances around the Milky Way; an expansion animation shows that, whether you stand in the Milky Way or in any other galaxy, every other galaxy recedes, and the farther ones recede faster. |
| 🌠 **Rotation curves and dark matter** | Four real galaxies (NGC 3198, NGC 2403, NGC 6503, DDO 154) with SPARC measurements. Measure the rotation speed with the 21 cm line from centre to edge, try to explain it with stars and gas, then add a dark matter halo until it fits. The 3D view is built from real VLA hydrogen maps and velocity fields (the THINGS survey) and SDSS and Legacy Surveys sky images; the matter rotates along the measured curve. |
| 🎯 **Challenges** | Catch all four visible Balmer lines, turn the aurora red, identify three unknown salts and the spectral class of three mystery stars from their spectra alone, weigh a binary system to within 5%, then find the inclination $i$ of β Aurigae from its light curve to weigh the true masses of its two stars, find 51 Pegasi b and measure the true mass and radius of HD 209458 b to within 10%, find $H_0$ from at least six galaxies to within 3%, and find a model that fits a rotation curve with a mean deviation under 6%. |
| ❔ **Guide with live demos** | The "Guide" button next to the language switch: step-by-step instructions for all nine experiment modes, plus demos in which a pointer clicks and drags on the real interface. It only opens when asked. |
| 📓 **Lab notebook** | Completed challenges are saved on the learner's own device. Every mode has its own link to share. |
| 📄 **Worksheets** | 8 A4 worksheets, downloaded directly as PDF files, with suggested answers for teachers; the data of each experiment can be downloaded as CSV and the screen as an image. |
| 📖 **USACodex** | 8 lessons, each with its own simulation, a "Try it" activity, a "Common misconception" card and an expandable "Deep dive" section with citations. Plus a spectral-line table, a photon-energy calculator and worked exercises. |
| 🧑‍🚀 **The Astronaut Slug** | A 3D mascot that travels with the learner: suggests the next step, explains what is on screen, runs to wherever something just happened, and celebrates completed challenges. |
| ∑ **Proper formulas** | All equations and symbols are typeset with LaTeX (KaTeX). |
| 🎚️ **Two modes** | *Basic* keeps things simple for beginners; *Full* adds energy values, transition tables and emission-versus-altitude plots. |
| 📱 **Any device** | Responsive layout for desktop, tablet and phone; keyboard shortcuts `1`–`5`, `Space`, `?`. |
| 📶 **Works offline** | After the first visit, both the Vietnamese and English versions are saved on the device and keep working without a connection. It can also be installed as an app on desktop and mobile. |

## Screenshots

| Atoms emit photons | Aurora by altitude |
|---|---|
| ![Hydrogen: an electron drops from n = 3 to n = 1 and emits a 102.6 nm ultraviolet photon](docs/ra-mat/anh-en/01-nguyen-tu-hydrogen.png) | ![22.6 keV electrons reach about 96 km: the violet-blue N₂⁺ fringe below the green 557.7 nm band](docs/ra-mat/anh-en/05-cuc-quang-tim-vien-duoi.png) |
| **Sun–Earth in 3D** | **Aurora right now** |
| ![Solar wind, bow shock, magnetosphere and auroral ovals around the Earth in 3D](docs/ra-mat/anh-en/07-mat-troi-trai-dat-3d.png) | ![Live NOAA data on a 3D Earth: Kp index, solar wind, Bz and the auroral oval](docs/ra-mat/anh-en/09b-cuc-quang-ngay-luc-nay-3d.png) |
| **Flame through the spectroscope** | **Spectroscopic binaries** |
| ![Strontium through the spectroscope: the 460.7 nm atomic line and the SrOH and SrCl bands](docs/ra-mat/anh-en/11-ngon-lua-strontium.png) | ![β Aurigae: two opposite velocity curves and a light curve with two eclipses, fitted at i = 76.8°](docs/ra-mat/anh-en/14-sao-doi-beta-aurigae.png) |
| **Exoplanet hunt** | **Hubble's law** |
| ![51 Pegasi b: star velocity folded by period, a periodogram peak at P = 4.234 days, and a 3D view of star and planet](docs/ra-mat/anh-en/16-san-ngoai-hanh-tinh-51-pegasi.png) | ![The Hubble diagram with all 10 galaxies, H₀ = 70.5 km/s/Mpc, next to a real image of the host galaxy of SN 1992aq](docs/ra-mat/anh-en/17-dinh-luat-hubble.png) |
| **3D map of the galaxies** | **3D galaxy and dark matter** |
| ![Galaxies placed at their true sky directions and distances around the Milky Way](docs/ra-mat/anh-en/18-ban-do-thien-ha-3d.png) | ![NGC 3198 in 3D, built from VLA hydrogen maps: red is receding, blue is approaching](docs/ra-mat/anh-en/20-thien-ha-3d-ngc3198.png) |

<details>
<summary>More screenshots</summary>

| Guide with live demos | USACodex |
|---|---|
| ![Live demo: the pointer presses “Through the spectroscope” on the real interface](docs/ra-mat/anh-en/24-thao-tac-mau.png) | ![USACodex lesson on metastable states and collisional quenching](docs/ra-mat/anh-en/25-usacodex-bai-hoc.png) |
| **Lab notebook** | **Worksheets** |
| ![Lab notebook: completed challenges with their dates](docs/ra-mat/anh-en/30-so-tay-phong-lab.png) | ![A4 worksheets, downloadable as PDF, with suggested answers for teachers](docs/ra-mat/anh-en/32-phieu-thuc-hanh.png) |
| **Seen from Earth: HD 209458 b crossing its star** | **The expanding universe, seen from another galaxy** |
| ![Seen from Earth, the orbit is almost edge-on (i = 86.7°): the planet crosses the stellar disc and the star dims to 98.42%](docs/gioi-thieu/anh-en/13-di-qua-dia-sao.png) | ![Standing at Abell 2634, every distance multiplied by 1.36: every galaxy recedes, and the farther ones recede faster](docs/gioi-thieu/anh-en/15-vu-tru-gian-no.png) |

<p align="center">
<img src="docs/ra-mat/anh-en/34-dien-thoai-cuc-quang.png" alt="The aurora on a phone" width="24%"> <img src="docs/ra-mat/anh-en/36-dien-thoai-ngon-lua.png" alt="A strontium flame on a phone" width="24%"> <img src="docs/ra-mat/anh-en/37-dien-thoai-ngoai-hanh-tinh.png" alt="Exoplanet hunt on a phone" width="24%"> <img src="docs/ra-mat/anh-en/38-dien-thoai-thien-ha.png" alt="The NGC 3198 rotation curve on a phone" width="24%">
</p>

</details>

## The science behind it

**Photons and energy levels.** A photon's energy and wavelength are related by

$$E = hf = \frac{hc}{\lambda}, \qquad hc \approx 1239.84\ \mathrm{eV\cdot nm},$$

which gives the handy rule $\lambda\,(\mathrm{nm}) \approx 1240 / \Delta E\,(\mathrm{eV})$. For hydrogen, $E_n = -13.6\ \mathrm{eV}/n^2$; transitions down to $n = 2$ form the visible Balmer series (656.3 · 486.1 · 434.0 · 410.2 nm).

**Why the aurora has several colours.** Its two main colours come from atomic oxygen, and both are *forbidden lines*: the ¹S state (emitting 557.7 nm) lives about 0.75 s, the ¹D state (emitting 630.0 nm) about 134 s. Lower down, the air is dense enough that atoms collide and lose their energy before they can radiate (*collisional quenching*). That is why the red line only shines in the very thin air above 200 km, while green dominates at about 100–150 km. More energetic electrons penetrate deeper, where N₂⁺ ions emit violet-blue light at 391.4 / 427.8 nm.

**Atomic lines and molecular bands.** In a flame, calcium, strontium, barium and copper form small molecules such as CaOH, SrOH, BaCl and CuCl. Molecules also vibrate and rotate, so instead of a single sharp line they emit a whole band. Through a spectroscope, this is how strontium (a broad red band at 640–690 nm plus a blue line at 460.7 nm) is told apart from lithium (essentially a single red line at 670.8 nm).

**Stellar spectra and the Doppler effect.** A star's hot surface emits a continuous spectrum close to that of a blackbody, peaking according to Wien's law

$$\lambda_{\max} \approx \frac{b}{T}, \qquad b \approx 2.898 \times 10^{6}\ \mathrm{nm\cdot K},$$

so an O-type star (above 30 000 K) peaks in the ultraviolet and an M-type star (2 400–3 700 K) in the infrared. Cooler gas further out absorbs exactly the wavelengths its atoms emit, leaving dark lines. Temperature decides which atoms are excited or ionized, so each class has its own set of lines: He II only in O stars, the strongest hydrogen in A stars, strong Ca II H and K in G–K stars, TiO bands in M stars. When a star moves along our line of sight at velocity $v$, all its lines shift by $\Delta\lambda = \lambda\, v / c$; at $v = 30\ \mathrm{km/s}$ the Hα line at 656.3 nm moves by only about 0.066 nm. The O₂ lines of Earth's atmosphere stay put.

**Weighing stars with a spectrum.** The two stars of a binary orbit a common barycentre, always on opposite sides of it, so their lines are Doppler-shifted in opposite directions. The radial velocity of star A over time is

$$v_A = \gamma + K_A\left[\cos(\nu + \omega) + e\cos\omega\right],$$

where $\gamma$ is the velocity of the barycentre, $\nu$ the true anomaly from Kepler's equation, $e$ the eccentricity and $\omega$ the argument of periastron; star B has the opposite sign and amplitude $K_B$. The heavier star sits closer to the barycentre and moves more slowly: $M_A / M_B = K_B / K_A$. Adding the period $P$, Kepler's third law gives

$$M_A \sin^3 i = 1.0361 \times 10^{-7}\,(1 - e^2)^{3/2}\,(K_A + K_B)^2\,K_B\,P \quad (M_\odot),$$

with $K$ in km/s and $P$ in days; for $M_B$, swap $K_B$ for $K_A$. A spectrum measures only the velocity along our line of sight, so the inclination $i$ must come from another measurement (interferometry, or the two stars eclipsing each other) before the true masses are known.

**Eclipsing binaries.** The separation of the two stars' centres on the sky is $d = r\sqrt{\cos^2\theta + \sin^2\theta\,\cos^2 i}$, where $r$ is the distance between the stars and $\theta = \nu + \omega$. When the stars line up with Earth, $d = r\cos i$; if $d < R_A + R_B$, the front star covers part of the back one and the combined brightness dips, twice per orbit. The closer $i$ is to $90^\circ$, the more is covered, so the eclipse depth reveals $i$. The hidden light is computed by splitting each stellar disc into thin rings, with the quadratic limb-darkening law $I(\mu) = 1 - u(1-\mu) - v(1-\mu)^2$ ($\mu$ is the cosine of the angle between the surface normal and the line of sight). For β Aurigae, each eclipse dims the system by about 6–7%.

**Exoplanets.** For a circular orbit, the host star's velocity is $v = -K\sin\left[2\pi(t - t_0)/P\right]$. For each trial frequency, the periodogram fits a sine curve $a\sin\omega t + b\cos\omega t + c$ by least squares and plots the fraction of the variance in the measurements that the sine curve explains. From $K$, $P$ and the stellar mass $M_\star$:

$$M_p \sin i = K\left(\frac{P}{2\pi G}\right)^{1/3}(M_\star + M_p)^{2/3},$$

solved by iteration; the semi-major axis is $a = \left[G(M_\star + M_p)P^2/4\pi^2\right]^{1/3}$. During a transit, the separation of the centres in units of the stellar radius is $d = (a/R_\star)\sqrt{\sin^2\theta + \cos^2\theta\,\cos^2 i}$ ($\theta = 0$ when the planet is between the star and Earth); the blocked light is computed as for the eclipsing binaries, with limb darkening, and the depth is roughly $(R_p/R_\star)^2$.

The star and the planet both orbit their barycentre; the star's orbit has a radius of only $a_\star = a\,M_p/(M_\star + M_p)$. For HD 209458 b, $a_\star \approx 4\,100$ km, about 0.5% of the stellar radius, so the 3D view has to exaggerate this motion 86 times to make it visible. The planet transits only if the impact parameter $b = (a/R_\star)\cos i$ is smaller than $1 + R_p/R_\star$; for HD 209458 b, $b = 8.76 \times \cos 86.71^\circ \approx 0.50$, so the planet crosses the disc about half a radius from its centre, as seen with “View from Earth”. For randomly oriented orbits, the chance of seeing a transit is only about $R_\star/a \approx 11\%$.

**Hubble's law.** The redshift is $z = (\lambda_\text{observed} - \lambda_0)/\lambda_0$; both the continuum and the lines of a galaxy are stretched by a factor $1 + z$, and for small $z$ the recession velocity is $v \approx cz$. The best straight line through the origin (least squares) has slope $H_0 = \sum v_k D_k / \sum D_k^2$; with all ten galaxies this is about 70.5 km/s/Mpc. The Hubble time is $1/H_0 = 977.8/H_0$ billion years, with $H_0$ in km/s/Mpc.

The 3D map converts right ascension and declination (J2000) into galactic coordinates with the standard rotation matrix, then places each galaxy at its distance $D$ on a single scale. Hubble's law does not single out a centre: if every galaxy seen from the Milky Way has $\vec v = H_0\vec r$, then seen from galaxy A, galaxy B recedes with $\vec v_B - \vec v_A = H_0(\vec r_B - \vec r_A)$, the same law with the same $H_0$. The expansion animation multiplies every distance by the same factor $a(t)$, so from any galaxy the others recede by the same rule.

**Rotation curves and dark matter.** On a circular orbit of radius $R$, the gravity of the mass $M(<R)$ inside it holds matter in place: $V^2 = G M(<R)/R$. The components add as squared velocities:

$$V^2 = V_\text{gas}|V_\text{gas}| + \Upsilon_\star V_\text{stars}^2 + V_\text{halo}^2, \qquad V_\text{halo}^2 = V_\infty^2\left[1 - \frac{R_c}{R}\arctan\frac{R}{R_c}\right],$$

where $\Upsilon_\star$ is the stellar mass-to-light ratio at 3.6 µm. With stars and gas alone, $V$ should fall towards the edge; the measurements stay almost flat. For NGC 3198 at $R = 44.08$ kpc, $V = 149$ km/s gives $M \approx 2.3 \times 10^{11}\,M_\odot$, about seven times the mass of the stars and gas combined.

## Accuracy

- Atomic wavelengths, energy levels and lifetimes come from the **NIST Atomic Spectra Database** (Kramida et al., 2024). Lines below 200 nm are vacuum wavelengths; all others are air wavelengths.
- The periodic table uses the NIST **Handbook of Basic Atomic Spectroscopic Data** (Sansonetti & Martin, 2005), converted to `assets/data/elements.js` by `tools/build-elements.py`. Line intensities are relative values from discharge sources, not flame colours. J levels of the same term are merged when they lie within 0.15 eV. At and elements from Z = 100 lack sufficient data.
- Concentration analysis: sensitivities are derived from the working ranges in *Flame Atomic Absorption Spectrometry: Analytical Methods* (Agilent, 2010), taking the upper limit as an absorbance of about 0.9; excited-atom ratios use the Boltzmann distribution with NIST transition probabilities. Instrument noise is simulated; ionization and chemical interferences are ignored.
- Physical constants follow **CODATA 2018**. Molecular flame bands are given at their peak positions following Gaydon, *The Spectroscopy of Flames* (1974); the BO₂ bands (452–580 nm) follow US patent 4,204,895. Relative intensities in the flame are illustrative.
- Auroral physics is checked against peer-reviewed work (Slanger & Copeland 2003; Solomon et al. 1988; Fang et al. 2010) and material from the **NOAA Space Weather Prediction Center**.
- Temperature ranges, colours and characteristic lines of the seven spectral classes follow OpenStax ***Astronomy 2e***, Table 17.2 (Fraknoi et al., 2022) and Gray & Corbally, *Stellar Spectral Classification* (2009). The Sun's effective temperature of 5 772 K follows **IAU 2015 Resolution B3**. The continuum is drawn as a blackbody at one representative temperature per class; this is an approximation, since real stellar spectra also show the Balmer jump and a forest of small overlapping lines.
- Orbits, masses, radii and temperatures of the four binaries come from peer-reviewed papers: Mizar A from Behr et al. (2011), with the inclination $i$ from Hummel et al. (1998); Spica from Tkachenko et al. (2016); Capella from Torres et al. (2015); β Aurigae (inclination, radii, masses, limb-darkening coefficients) from Southworth et al. (2007), with $K$ and $\gamma$ from the orbit of Smith (1948), as listed in Table 7 of Behr et al. (2011). The discovery of the first spectroscopic binary follows Pickering (1890). The constant in the mass formula is derived from the nominal $GM_\odot$ of **IAU 2015 Resolution B3**. The app compares the masses the learner measures with the published values.
- Exoplanets: τ Boötis b and 51 Pegasi b from Butler et al. (2006) (period, $K$, r.m.s. scatter of the measurements, mass, temperature and distance of the host star); HD 209458 b from Torres, Winn & Holman (2008), with the r.m.s. and distance from Butler et al. (2006). The discoveries follow Mayor & Queloz (1995) and Charbonneau et al. (2000). $GM$ and radii of the Sun and Jupiter from **IAU 2015 Resolution B3**. The app recomputes $M_p \sin i$ from $K$, $P$ and $M_\star$ and compares it with the published value.
- Galaxies: Freedman et al. (2001), with distances from Table 4 (Cepheids, column $D_0$), Table 6 (type Ia supernovae) and Table 7 (Tully–Fisher); velocities from Table 5 (heliocentric) for the three Cepheid galaxies and from Tables 6 and 7 (relative to the cosmic microwave background) for the clusters and supernova hosts. The original relation follows Hubble (1929); the age of the universe of 13.8 billion years follows Planck (2020). The galaxy pictures are real images from the Legacy Surveys (DR9, DR10) and SDSS (CC BY 4.0, credited on the image), with centre and supernova positions from NED and an angular scale bar drawn to scale; details in [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md).
- Rotation curves, 3.6 µm luminosities and gas masses from **SPARC** (Lelli, McGaugh & Schombert 2016). Gas and velocity maps from **THINGS** (Walter et al. 2008). The face-on discs are reconstructed from the tilted images using the inclination and the position angle of the major axis, assuming a thin circular disc; which side is nearer to Earth is an assumption based on the winding of the spiral arms (undetermined for DDO 154). NGC 6503 is not in THINGS, so its gas is a smooth model and its star colours are re-tinted.
- Aurora right now uses open data from **NOAA SWPC**; the oval comes from the OVATION Prime model (Newell et al. 2014).
- Every USACodex lesson lists its own sources; the full list is under *USACodex → Applications & references*.
- **What is illustrative:** disc thickness, the central bulge and sparse star halo, particle size and the speed of time in the 3D galaxy view, the width of the 21 cm line, intensity ratios in the animations, speeds of motion, the shape of auroral curtains, the strength and width of absorption lines in the stellar spectra, the light waves around the star, the sizes and distances in the 3D Sun–Earth view (the Earth completes an orbit in about 80 seconds instead of a year), time in the binary experiment (one orbit is sped up to 6–24 seconds), and the sizes of Mizar A's two stars (the source gives no radii) and their 9 000 K temperature (a typical A-type value, since the source gives only the spectral type). The light curve is computed at a single wavelength of 550 nm, ignoring tidal distortion and light reflected between the stars, and the brightness measurements carry no noise; limb-darkening coefficients for systems other than β Aurigae are illustrative. Binary orbits in the 3D view are to scale, and so are the star sizes for Spica and Capella. In the exoplanet hunt, orbits are taken as circular; observing only during the first 40% of each day, the 0.2% brightness noise and the limb-darkening coefficients of HD 209458 are illustrative, and the star's orbit around the barycentre is exaggerated (in the flat picture and in the 3D view); the inclinations of τ Boötis b and 51 Pegasi b are unknown, so the 3D view draws $i = 60°$ and their star and planet sizes are illustrative, while for HD 209458 the star, planet and orbit are to scale. In the Hubble's-law mode, the galaxy spectrum is that of a single 5 000 K star with broadened G–K-type lines, and a velocity is accepted when it is within 80 km/s; on the 3D map the Milky Way and the galaxies are hugely enlarged so they can be seen, and the expansion animation shows an idealised uniform expansion that ignores each galaxy's own motion. Every such simplification is noted in the interface itself.

## Running it locally

Aurora-LAB is a static site with no build step. You only need a simple web server, because browsers will not load JavaScript modules from `file://`.

```bash
git clone https://github.com/minhtali-usac/minhtali-usac.github.io.git aurora-lab
```

```bash
cd aurora-lab
```

```bash
python -m http.server 8765
```

Then open <http://localhost:8765>. The first visit needs an internet connection to load fonts, three.js and KaTeX from CDNs; after that the service worker keeps a copy. On `localhost` the service worker always asks the server first, so code changes show up immediately.

After editing content, run these two scripts again (the deploy workflow also runs them):

```bash
node tools/build-en.mjs
```

```bash
node tools/build-sw.mjs
```

After changing `phieu-thuc-hanh.html`, also run `node tools/build-pdf.mjs` (needs Chrome or Edge) to rebuild the PDFs in `assets/pdf/`; the deploy workflow does not do this.

`build-sw.mjs` writes the file list and a version hash into `sw.js`; when content changes, visitors' browsers fetch the new version automatically.

## Project structure

```
en/                   English version, GENERATED by tools/build-en.mjs (do not edit by hand)
tools/                Translation dictionary (en.json), the English build script and the sw.js update script
phieu-thuc-hanh.html  Printable A4 worksheets with suggested answers
index.html            Page shell and dialogs (USACodex, Guide, About, Quick quiz)
manifest.webmanifest  Metadata for installing Aurora-LAB as an app
sw.js                 Service worker: keeps the site on the device for offline use
assets/css/style.css  All styling
assets/img/gal/       Real images of the 10 galaxies and galaxy clusters (Legacy Surveys, SDSS) for the Hubble's-law mode
assets/img/rot/       Face-on maps of 4 galaxies (THINGS, SDSS, Legacy Surveys), built by tools/build-rot-maps.py
assets/js/
  data.js           Single source of data: elements, energy levels, spectral lines, star classes, glossary, quizzes, references
  core.js           Vietnamese number formatting, wavelength-to-colour, shared state store, KaTeX, Earth rendering
  spectrum.js       The shared 380–780 nm spectrum bar
  ptable.js         Periodic table of spectra; merges the 99 NIST elements into the shared data
  sim-atom.js       "Atoms emit photons" experiment
  sim-aurora.js     "Aurora by altitude" experiment
  aurora-live.js    "Aurora right now" mode: NOAA data, polar map
  sunearth3d.js     3D Sun – solar wind – magnetosphere view (three.js, loaded on demand)
  sim-flame.js      "Flame and spectroscope" experiment
  sim-analysis.js   Flame tab, Measure concentration mode (AAS, AES)
  sim-star.js       "Reading starlight" experiment: spectral classes O–M, blackbody, Doppler effect
  sim-binary.js     Spectroscopic-binary mode: Kepler orbits, velocity curves, light curves, weighing the stars
  sim-exo.js        Exoplanet-hunt mode: radial velocities, periodogram, transit
  sim-hubble.js     Hubble's-law mode: galaxy redshifts, Hubble diagram, H₀
  sim-gal.js        Galaxies tab: combines the Hubble's-law and rotation-curve modes
  sim-rot.js        Rotation-curve mode: 21 cm line, stars, gas and dark halo
  rot3d.js          3D galaxies from real observed maps (three.js, loaded on demand)
  binary3d.js       3D view of binary orbits, line of sight and inclination (three.js, loaded on demand)
  exo3d.js          3D view of a star and its planet around the barycentre, seen from Earth (three.js, loaded on demand)
  hubble3d.js       3D map of the galaxies and the expanding-universe animation (three.js, loaded on demand)
  codex.js          USACodex: 8 concept simulations, citations
  codex-deep.js     "Try it", "Common misconception" and "Deep dive" content
  wave3d.js         3D electromagnetic wave (USACodex lesson 1)
  app.js            Orchestration: tabs, control panel, challenges, quiz, shortcuts
  progress.js       Lab notebook: completed challenges kept on the device
  guide.js          Step-by-step guide and live demos on the real interface
  export.js         CSV data and screen image export
  buddy.js          The Astronaut Slug: menu, contextual reactions, movement
  mascot3d.js       3D model of the Astronaut Slug
  fx.js             Confetti when a challenge is completed
  pwa.js            Service worker registration, the “Install app” button, update notices
docs/gioi-thieu/      Earlier screenshots (a few still used in the README)
docs/ra-mat/          Screenshots (anh/ in Vietnamese, anh-en/ in English) used in the README
```

## Feedback

Suggestions, scientific corrections and ideas for new lessons are all welcome: open an [Issue](https://github.com/minhtali-usac/minhtali-usac.github.io/issues) or email minhvo.091003.nckh@gmail.com or clb.usac@gmail.com. For scientific content, please include a reference so the team can verify it.

## Sponsorship and partnerships

Aurora-LAB is free for every learner. See [`DONATE.md`](DONATE.md#english) for ways to support it and to contact us about sponsorship or partnerships.

## Copyright

© 2026 USAC Astronomy Club. **All rights reserved** for the source code, content, design, images, the club's name and logo, and the Astronaut Slug mascot.

The source code is public for reference and transparency; it is not an open-source license. You are free to **use Aurora-LAB for learning and teaching**, share links, and quote briefly or take screenshots with the credit "Aurora-LAB – USAC Astronomy Club". Copying, modifying or redistributing the code or content requires the club's written permission (contact: minhvo.091003.nckh@gmail.com or clb.usac@gmail.com). Details: [`LICENSE`](LICENSE).

Third-party libraries, fonts, data and images keep their original licenses, see [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md).

## Contact

<div align="center">

**USAC ASTRONOMY CLUB** · BRINGING ASTRONOMY TO THE COMMUNITY

[Facebook](https://www.facebook.com/clbusac) · [minhvo.091003.nckh@gmail.com](mailto:minhvo.091003.nckh@gmail.com) · [clb.usac@gmail.com](mailto:clb.usac@gmail.com) · [web.clbtvusac.com](https://web.clbtvusac.com) · [auroralab.clbtvusac.com](https://auroralab.clbtvusac.com)

</div>
