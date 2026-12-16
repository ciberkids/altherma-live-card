# Altherma Live Card

A live drawing of your Daikin Altherma heat pump (ROTEX, Hoval Belaria and the other Altherma
brands) for Home Assistant, from the values [ESPAltherma](https://github.com/raomin/ESPAltherma) 1.x
reads through the X10A port.

![Heating the house, light theme](images/card-light-space.jpg)

- **The circuit, live:** the outdoor unit with its fan turning while the compressor runs and
  stopping for a defrost; the heat exchanger; the backup heater glowing while it heats; the pump;
  the 3-way valve sending the water to the hot water tank or to the house. The pipes take the
  colour of the water in them, from blue (15°) to red (55°), and dots run along them as fast as
  the water flows.
- **Hot water and showers:** the tank fills with the colour of its temperature, shows its target
  and how many showers it holds now.
- **What it does for you:** the heat it puts into the water (flow × ΔT), the power it draws, the
  live COP, ΔT, flow and water pressure.
- **The last hours:** leaving, return, tank and outdoor temperatures and the compressor speed, with
  the hot water runs and the defrosts marked.
- **The board's health:** online or not, how long since its last values, WiFi signal, the access
  point it is on, its IP, uptime, last reset and last crash (with the ESPAltherma fork that reports
  them).
- Tap any value for its history. Follows your theme, light or dark. English, Italian and German.
  On a phone the drawing switches to larger text.

![Heating hot water, dark theme](images/card-dark-dhw.jpg)

## Install

**From the Marketplace** (Home Assistant 2026.12 and later, or HACS before it):
1. Open the Marketplace, then the menu (⋮) → *Custom repositories*.
2. Add `https://github.com/ciberkids/altherma-live-card`, type *Dashboard*.
3. Find **Altherma Live Card** and download it. Reload the browser page (Ctrl+Shift+R).

**By hand:** copy `dist/altherma-live-card.js` to `config/www/` and add `/local/altherma-live-card.js`
as a *JavaScript module* in Settings → Dashboards → ⋮ → Resources.

## Use

```yaml
type: custom:altherma-live-card
```

It finds the ESPAltherma entities by itself. All options can be set in the card's visual editor:

| Option | Default | |
| --- | --- | --- |
| `title` | Heat pump | card title |
| `tank_volume` | `200` | litres of your hot water tank |
| `shower_liters` | `60` | litres of water at the shower temperature one shower takes (8 L/min for 7–8 min) |
| `shower_temp` | `40` | shower temperature, °C |
| `cold_water_temp` | `10` | mains water temperature, °C |
| `power_entity` | none | your own power meter on the heat pump (W or kW): then the power and the COP come from it |
| `hours` | `24` | hours of history in the chart |
| `show_history` | `true` | the chart |
| `show_diagnostics` | `true` | the board's health line |
| `ap_names` | none | names for your access points, by BSSID: `{"AA:BB:CC:11:22:33": "Basement"}` |
| `entities` | found | override the entity of any value, e.g. `entities: {tank: sensor.my_tank}` |

Keys of `entities`: `outdoor`, `hp_out` (water out of the heat pump, R1T), `leaving` (after the
backup heater, R2T), `inlet` (return, R4T), `refrigerant` (R3T), `tank` (R5T), `room`,
`dhw_setpoint`, `lw_setpoint`, `room_setpoint`, `flow`, `pressure`, `compressor`, `current`,
`voltage`, `discharge`, `mode`, `defrost`, `thermostat`, `valve` (3-way valve, on = hot water),
`pump`, `buh1`, `buh2`, `booster`, `powerful`, `error`, `rssi`, `ap`, `ip`, `uptime`,
`last_reset`, `last_crash`, `timestamp`.

### The values ESPAltherma must read

Uncomment these in your definition file (the names are those of the Altherma LT files; other files
have the same values under similar names, set them with `entities`):
`Operation Mode`, `Defrost Operation`, `R1T-Outdoor air temp.`, `Discharge pipe temp.`,
`INV primary current (A)`, `Voltage (N-phase) (V)`, `INV frequency (rps)`,
`Thermostat ON/OFF`, `DHW setpoint`, `LW setpoint (main)`, `3way valve(On:DHW_Off:Space)`,
`BUH Step1`, `BUH Step2`, `BSH`, `Water pump operation`, `Leaving water temp. before BUH (R1T)`,
`Leaving water temp. after BUH (R2T)`, `Refrig. Temp. liquid side (R3T)`,
`Inlet water temp.(R4T)`, `DHW tank temp. (R5T)`, `Indoor ambient temp. (R1T)`, `RT setpoint`,
`Flow sensor (l/min)`, `Water pressure`. What is missing is left out of the drawing.

## How the figures are worked out

- **Heat out** = flow (L/min) ÷ 60 × 4.186 kJ/(kg·K) × (leaving − return).
- **Power in** ≈ mains voltage × the inverter's primary current: a close estimate of the
  compressor's share, without the pump and the electronics. With `power_entity` it is your meter.
- **COP** = heat out ÷ power in, shown while the compressor draws more than 150 W.
- **Showers**: a fully mixed tank gives V (T<sub>tank</sub> − T<sub>shower</sub>) / (T<sub>shower</sub> − T<sub>cold</sub>)
  litres at the shower temperature, a perfectly layered one V (T<sub>tank</sub> − T<sub>cold</sub>) / (T<sub>shower</sub> − T<sub>cold</sub>);
  a real tank is in between, so the card takes the mean and divides by `shower_liters`.
  Hover the number to see the litres.

![On a phone](images/card-dark-defrost.jpg)

## Licence

MIT
