# Auditoría matemática del banco de Bode

Se revisaron los 11 ejercicios del banco antes de cambiar la secuencia. Se reconstruyeron $N(s)$ y $D(s)$ a partir de las transferencias impresas. Los factores simples aportan ±20 dB/década y ±90°, y el par de ceros de B6 y P3.5 aporta +40 dB/década y +180°. Su frecuencia natural es 1 rad/s y su amortiguamiento es 0,5. Los factores en el origen actúan desde el inicio de la banda positiva.

Para verificar continuidad se calculó cada extremo sumando los aportes y se comprobó $y_f=y_i+m\log_{10}(\omega_f/\omega_i)$ en cada tramo. Para la curva exacta se resolvieron $\lvert N(j\omega)\rvert^2-\lvert D(j\omega)\rvert^2=0$ e $\operatorname{Im}[N(j\omega)\overline{D(j\omega)}]=0$, conservando para los cruces de fase únicamente el semieje real negativo. La estabilidad corresponde a las raíces de $D+N$ con realimentación unitaria negativa.

## Magnitud por rectas

Cada par indica frecuencia en rad/s y magnitud en dB. Las frecuencias interiores son los quiebres. Cada pendiente corresponde a un intervalo entre dos frecuencias consecutivas.

| Ejercicio | ω → M (dB) | Pendientes (dB/década) |
| --- | --- | --- |
| B1 | 0.01 → 40 · 100 → -40 · 1000 → -80 · 10000 → -140 | -20, -40, -60 |
| B2 | 0.0001 → -20 · 1 → 60 · 10 → 40 · 100 → 40 · 10000 → -40 | 20, -20, 0, -40 |
| B3 | 0.01 → 20 · 1 → -20 · 10 → -20 · 1000 → -100 | -20, 0, -40 |
| B4 | 0.01 → 140 · 10 → -40 · 100 → -80 · 1000 → -100 · 10000 → -100 | -60, -40, -20, 0 |
| B5 | 0.01 → -100 · 10 → 20 · 100 → 40 · 1000 → 40 · 1000000 → -20 | 40, 20, 0, -20 |
| B6 | 0.01 → 60 · 1 → 20 · 10 → 20 · 100 → 0 · 1000 → -40 · 100000 → -160 | -20, 0, -20, -40, -60 |
| P3.1 | 0.01 → 20 · 1 → 20 · 10 → 0 · 100 → -40 · 10000 → -160 | 0, -20, -40, -60 |
| P3.2 | 0.01 → 80 · 1 → 40 · 20 → -12.0412 · 1000 → -113.9794 | -20, -40, -60 |
| P3.3 | 0.01 → -60 · 1 → 20 · 10 → 40 · 100 → 20 · 10000 → -60 | 40, 20, -20, -40 |
| P3.4 | 0.01 → 60 · 1 → 60 · 2 → 53.9794 · 10 → 26.0206 · 1000 → -93.9794 | 0, -20, -40, -60 |
| P3.5 | 0.01 → 60 · 1 → 20 · 10 → 40 · 100 → 40 · 1000 → 20 · 100000 → -60 | -20, 20, 0, -20, -40 |

## Fase por rectas

Cada par indica frecuencia en rad/s y fase en grados. Las frecuencias interiores inician o terminan al menos una transición. Un factor de frecuencia central $\omega_b$ transiciona entre $\omega_b/10$ y $10\omega_b$. En B1 y B4 se amplió la banda de fase en una década para construir el tramo horizontal final.

| Ejercicio | ω → φ (°) | Pendientes (°/década) |
| --- | --- | --- |
| B1 | 0.01 → -90 · 10 → -90 · 100 → -135 · 1000 → -225 · 10000 → -270 · 100000 → -270 | 0, -45, -90, -45, 0 |
| B2 | 0.0001 → 90 · 0.1 → 90 · 1 → 0 · 10 → -45 · 100 → -90 · 1000 → -180 · 10000 → -180 | 0, -90, -45, -45, -90, 0 |
| B3 | 0.01 → -90 · 0.1 → -90 · 1 → -45 · 10 → -90 · 100 → -180 · 1000 → -180 | 0, 45, -45, -90, 0 |
| B4 | 0.01 → -270 · 1 → -270 · 10 → -225 · 100 → -135 · 1000 → -45 · 10000 → 0 · 100000 → 0 | 0, 45, 90, 90, 45, 0 |
| B5 | 0.01 → 180 · 1 → 180 · 10 → 135 · 100 → 45 · 1000 → -45 · 10000 → -90 · 1000000 → -90 | 0, -45, -90, -90, -45, 0 |
| B6 | 0.01 → -90 · 0.1 → -90 · 1 → -45 · 10 → -45 · 100 → -135 · 1000 → -225 · 10000 → -270 · 100000 → -270 | 0, 45, 0, -90, -90, -45, 0 |
| P3.1 | 0.01 → 0 · 0.1 → 0 · 1 → -45 · 10 → -135 · 100 → -225 · 1000 → -270 · 10000 → -270 | 0, -45, -90, -90, -45, 0 |
| P3.2 | 0.01 → -90 · 0.1 → -90 · 2 → -148.54635 · 10 → -211.45365 · 200 → -270 · 1000 → -270 | 0, -45, -90, -45, 0 |
| P3.3 | 0.01 → 180 · 0.1 → 180 · 1 → 135 · 10 → 0 · 100 → -135 · 1000 → -180 · 10000 → -180 | 0, -45, -135, -135, -45, 0 |
| P3.4 | 0.01 → 0 · 0.1 → 0 · 0.2 → -13.54635 · 1 → -76.45365 · 10 → -211.45365 · 20 → -238.54635 · 100 → -270 · 1000 → -270 | 0, -45, -90, -135, -90, -45, 0 |
| P3.5 | 0.01 → -90 · 0.1 → -90 · 1 → 0 · 10 → 45 · 100 → -45 · 1000 → -135 · 10000 → -180 · 100000 → -180 | 0, 90, 45, -90, -90, -45, 0 |

## Cruces, márgenes y estabilidad

Cada par muestra la frecuencia en rad/s y el margen en grados para MF o dB para MG. Las flechas ↑ y ↓ indican el sentido cuando hay dos cruces de 0 dB. En una meseta de fase se informa el borde finito y el MG mínimo de esa meseta. En esos casos la magnitud se aleja de 0 dB hacia el extremo abierto y el MG aumenta. El MG exacto infinito corresponde a la ausencia de contacto finito con el semieje real negativo.

| Ejercicio | K normalizada | Rectas · MF | Rectas · MG | Exacto · MF | Exacto · MG | Polos de cierre en semiplano derecho |
| --- | ---: | --- | --- | --- | --- | ---: |
| B1 | 1 | (1; 90) | (316,228; 60) | (0,999950; 89,37) | (316,228; 60,83) | 0 |
| B2 | 1000 | (0,001; −90) ↑ · (1000; 0) ↓ | (1000; 0), meseta −180° a partir de ese borde | (0,001000001; −90,11) ↑ · (995,012; 11,02) ↓ | ∞ | 0 |
| B3 | 0,1 | (0,1; 90) | (100; 60), meseta −180° a partir de ese borde | (0,100494; 94,59) | ∞ | 0 |
| B4 | 10 | (2,15443; −75) | (31,6228; 60) | (2,17121; −76,38) | (30,0150; 58,26) | 2 |
| B5 | 0,1 | (3,16228; −22,5) ↑ · (100000; 90) ↓ | (1; 20), meseta +180° para 0 < ω ≤ 1 | (3,24320; −20,01) ↑ · (99994,949; 90,64) ↓ | ∞ | 0 |
| B6 | 10 | (100; 45) | (316,228; 20) | (77,9711; 54,91) | (333,167; 21,74) | 0 |
| P3.1 | 10 | (10; 45) | (31,6228; 20) | (7,79805; 54,90) | (33,3167; 21,74) | 0 |
| P3.2 | 100 | (10; −31,45) | (4,47214; −13,98) | (9,47970; −19,34) | (4,47214; −13,56) | 2 |
| P3.3 | 10 | (0,316228; −22,5) ↑ · (316,228; 22,5) ↓ | (0,1; 20), meseta +180° para 0 < ω ≤ 0,1 · (1000; 20), meseta −180° a partir de ese borde | (0,324410; −21,88) ↑ · (308,252; 21,88) ↓ | ∞ | 0 |
| P3.4 | 1000 | (27,1442; −64,52) | (5,84804; −35,34) | (26,5179; −62,87) | (5,65685; −34,07) | 2 |
| P3.5 | 10 | (3162,28; 22,5) | (10000; 20), meseta −180° a partir de ese borde | (3083,37; 19,99) | ∞ | 0 |

## Decisiones del recorrido

- En B1, las consignas anteriores B1.17, B1.18, B1.21 y B1.22 se reemplazaron por el uso directo de los aportes ya confirmados. B1.28 y B1.33 recuperan automáticamente el centro de fase. La fase en el centro sigue siendo un cálculo del alumno. Los números de paso visibles siguen el orden actualizado.
- En B6, el polo simple y el par de ceros comparten 1 rad/s. En magnitud, la pendiente previa de −20 pasa a (−20−20+40=0) dB/década. En fase comparten el comienzo y el final de transición, y cada factor conserva su pendiente y sus ángulos propios.
- En B2, las rectas hacen coincidir 0 dB y −180° a 1000 rad/s. La curva exacta tiene 11,02° de MF en el cruce descendente y ningún cruce finito de fase. En B5 y P3.3 se reconoce que +180° y −180° representan el mismo semieje real negativo.
- La práctica obligatoria termina con la lectura de los márgenes por rectas. Desde el resultado se puede abrir una extensión con la curva exacta y la comprobación de estabilidad mediante $D+N$.

