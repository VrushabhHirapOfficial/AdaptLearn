import{r as t,j as r,m as y}from"./index-D1E1ji3t.js";function Y({children:x,className:g="",intensity:a=10}){const o=t.useRef(null),[s,n]=t.useState({rotateX:0,rotateY:0}),[i,v]=t.useState({x:50,y:50}),[l,c]=t.useState(!1),f=t.useCallback(u=>{if(!o.current)return;const e=o.current.getBoundingClientRect(),d=(u.clientX-e.left)/e.width,p=(u.clientY-e.top)/e.height;n({rotateY:(d-.5)*a,rotateX:-(p-.5)*a}),v({x:d*100,y:p*100})},[a]),m=t.useCallback(()=>{n({rotateX:0,rotateY:0}),c(!1)},[]);return r.jsxs(y.div,{ref:o,onMouseMove:f,onMouseEnter:()=>c(!0),onMouseLeave:m,animate:{rotateX:s.rotateX,rotateY:s.rotateY},transition:{type:"spring",stiffness:300,damping:20},style:{perspective:1e3,transformStyle:"preserve-3d"},className:`relative ${g}`,children:[x,r.jsx("div",{className:"absolute inset-0 rounded-2xl pointer-events-none transition-opacity duration-300",style:{opacity:l?1:0,background:`radial-gradient(
            350px circle at ${i.x}% ${i.y}%,
            rgba(255, 255, 255, 0.06),
            transparent 60%
          )`}}),r.jsx("div",{className:"absolute inset-0 rounded-2xl pointer-events-none transition-opacity duration-300",style:{opacity:l?.5:0,background:`linear-gradient(
            ${135+s.rotateY*5}deg,
            rgba(255, 255, 255, 0.04),
            transparent 50%
          )`}})]})}export{Y as T};
