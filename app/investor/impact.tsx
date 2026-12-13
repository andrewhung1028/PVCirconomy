"use client";

import { useState } from "react";
import s from "./impact.module.css";

function Slabs() {
  return <svg viewBox="0 -16 160 136" aria-hidden="true">
    <path fill="#dfe1dd" d="m6 85 85-37 63 29-85 38z"/>
    {[0,-30,-60].map((lift,i)=><g key={lift} transform={`translate(0 ${lift})`}>
      <path fill={i===2?"#f4c526":"#e4e6e6"} d="m13 83 78-34 55 24-78 34z"/>
      <path fill={i===2?"#c58d00":"#919ba0"} d="m68 107 78-34v6l-78 34z" stroke="none"/>
      <path fill={i===2?"#f8d868":"#c0c8ca"} d="m13 83 55 24v6L13 89Z"/>
      <path fill="none" stroke="#373e42" strokeWidth="1.5" d="m13 83 78-34 55 24v6l-78 34-55-24zM13 83l55 24 78-34M68 107v6"/>
      {i<2&&[[26,79],[68,97],[101,83],[134,70]].map(([x,y])=>
        <g key={x} transform={`translate(${x} ${y})`}>
          <path fill="#b9c0c4" stroke="#373e42" strokeWidth="1.1" d="M0 0v-23l8 1V0l-4 2z"/>
          <path fill="white" d="M1 0v-22l3 1V1z"/>
        </g>
      )}
      {i===2&&<path fill="none" stroke="#9b6b08" d="m39 72 55 24M65 60l55 24M31 91l78-34M50 99l78-34"/>}
    </g>)}
  </svg>;
}

function Shoe() {
  return <svg viewBox="0 0 160 124" aria-hidden="true">
    <ellipse cx="81" cy="106" rx="70" ry="5" fill="#dfe1dd"/>
    <g stroke="#30383c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path fill="#fff" d="M12 71q-2-20 7-39 3-5 8-1 15 17 31 10l-2-14q0-5 6-3l37 25q11 8 34 12 14 3 15 15-13 12-47 11L54 73l-31 4z"/>
      <path fill="#d4dadd" d="M12 66q0-13 4-23 7 4 19 4l17 17-15 8zM94 64l11-11q9 6 28 8 14 3 15 15z"/>
      <path fill="#9ba6ab" d="M45 68 70 47l7 4-20 21zM64 72l18-17 7 5-14 14z"/>
      <path fill="#fff" d="M8 67q17 2 29-1 17-3 41 7 35 11 68-3 9-2 5 8l-21 11-111-6q-11-4-11-16z"/>
      <path fill="#f4c526" d="M11 77q25-3 42-1l35 9q34 5 63-8 1 9-17 14-25 9-45 6l-38-8-31 5q-8 1-9-17z"/>
      <path fill="none" d="m60 41 10-8m-2 13 10-8m-2 13 10-8m-2 13 10-8M22 86l3 7m9-8 3 6m62 0 1 7m10-8 2 7m9-9 2 6"/>
      <path strokeWidth="1.4" d="M18 55h8m-8 5h12M117 67l3-4m3 5 3-4"/>
    </g>
  </svg>;
}

function Phones() {
  return <svg viewBox="0 0 160 124" aria-hidden="true">
    <ellipse cx="80" cy="110" rx="61" ry="6" fill="#dfe1dd"/>
    <g stroke="#30383c" strokeWidth="2">
      <g transform="translate(27 24) rotate(-12 25 44)">
        <rect width="49" height="84" rx="8" fill="#bac2c6"/>
        <rect x="4" y="-2" width="49" height="84" rx="8" fill="#e5e9e9"/>
        <rect x="10" y="4" width="20" height="22" rx="6" fill="white"/>
        <circle cx="16" cy="11" r="3"/><circle cx="24" cy="19" r="3"/>
      </g>
      <g transform="translate(73 8) rotate(12 28 49)">
        <rect x="-4" y="3" width="56" height="99" rx="10" fill="#909ba1"/>
        <rect width="56" height="99" rx="10" fill="#30383c"/>
        <rect x="3" y="3" width="50" height="93" rx="7" fill="white" stroke="none"/>
        <path d="M22 7h12M22 91h12" strokeWidth="3" strokeLinecap="round"/>
        <g strokeWidth="1.6" fill="none">
          <path d="M10 29h7l5 5v6M29 21v22M45 29h-6l-5 5v7M9 49h11m18 0h10M10 69h7l5-5v-6M29 76V58M45 69h-6l-5-5v-6"/>
          <rect x="16" y="37" width="25" height="24" rx="3" fill="#f4c526"/>
          <rect x="22" y="43" width="13" height="12" rx="1"/>
        </g>
      </g>
    </g>
  </svg>;
}

const examples = [
  { art: <Slabs/>, input: "43.89 metric tons of glass pozzolan", value: "32", use: "concrete floor slabs", note: "1,000 sq ft each, 6 inches thick. Replacing 30% of the cement would displace cement with a manufacturing footprint of 40.3 metric tons of CO₂e. Net savings are unverified." },
  { art: <Shoe/>, input: "2.55 metric tons of recycled EVA", value: "69,000", use: "pairs of shoe outsoles", note: "Recycled portion only, at 37 g per pair in a footwear study." },
  { art: <Phones/>, input: "27.1 kg of contained silver", value: "300,000", use: "smartphones’ worth of silver", note: "Based on 90 mg of silver in one tested phone model." },
];

function Assumptions() {
  return <details className={s.notes}>
    <summary>How we calculated the equivalents</summary>
    <div><b>Glass.</b> Assuming the <a href="#economics">revenue model’s</a> 43.89 metric tons of glass pozzolan can replace 30% of the cement by weight in a <a href="https://www.nrmca.org/wp-content/uploads/NRMCA_IWLCA_V4_FINAL_20261006-PM.pdf#page=51">U.S. reference mix</a> with 543.6 lb of cement per cubic yard, the mix yields about 593 cubic yards of concrete. A <a href="https://pozzotive.com/pozzotive-in-use/">Yale project</a> used a 30% replacement rate with a different glass source. Solar glass requires separate testing.</div>
    <div><b>Carbon.</b> The displaced cement represents about 40.3 metric tons of CO₂e at <a href="https://www.cement.org/wp-content/uploads/2026/07/PCA_EPD_Portland_Athena_Final_revised_Jul2026.pdf">919 kg CO₂e per metric ton of U.S. Portland cement</a> from raw materials through manufacturing. Net savings depend on actual substitution, glass processing and transportation emissions.</div>
    <div><b>Footwear.</b> The example assumes 5% EVA by panel weight, 90% recovery and 85% conversion into usable material. A <a href="https://doi.org/10.1007/s00170-023-11332-1">footwear study (Table 4)</a> used 18.5 g of recycled EVA per outsole from shoe manufacturing scrap. Solar EVA still needs footwear qualification.</div>
    <div><b>Silver.</b> At 95% purity, 28.5 kg of the modeled silver product contains 27.075 kg of silver. A <a href="https://www.plymouth.ac.uk/news/scientists-use-a-blender-to-reveal-whats-in-our-smartphones">University of Plymouth test</a> found 90 mg in one smartphone. Silver content varies by model.</div>
  </details>;
}

export function Impact() {
  const [record, setRecord] = useState(false);
  return <div className={s.impact}>
    <div className={s.header}>
      <strong>1 MW of retired panels</strong>
      <div role="group" aria-label="View batch example">
        <button type="button" aria-pressed={!record} onClick={()=>setRecord(false)}>Potential uses</button>
        <button type="button" aria-pressed={record} onClick={()=>setRecord(true)}>Batch record</button>
      </div>
    </div>
    {record ? <div className={s.record}>
      <div><b>01</b><div><strong>Collection</strong>About 3,333 panels rated at 300 W each, weighing 66.7 metric tons in total at 20 kg per panel.</div></div>
      <div><b>02</b><div><strong>Separation</strong>At 99.3% recovery by weight, the model yields about 66.2 metric tons of recovered material. Separation uses under 1 kWh per panel.</div></div>
      <div><b>03</b><div><strong>Destination</strong>For each shipment, record the material, weight, recipient and next use. A buyer’s receipt documents delivery.</div></div>
      <div className={s.caption}>Illustrative batch. Actual records rely on site measurements and delivery documents.</div>
    </div> : <>
      {examples.map(item=><div key={item.input} className={s.row}>
        {item.art}
        <div>
          <div className={s.input}>{item.input}</div>
          <strong>{item.value}</strong>
          <b>{item.use}</b>
          <div className={s.caption}>{item.note}</div>
        </div>
      </div>)}
      <div className={s.caption}>Approximate material equivalents assuming all output meets buyer specifications. These applications are in development. Actual yields vary.</div>
      <Assumptions/>
    </>}
  </div>;
}
