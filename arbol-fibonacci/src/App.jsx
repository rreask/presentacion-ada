import React, { useState, useMemo, useRef, useEffect } from 'react';
import { ZoomIn, ZoomOut, RefreshCw, Maximize, Info } from 'lucide-react';

// --- Lógica del Árbol de Fibonacci ---

const NODE_RADIUS = 25;
const VERTICAL_SPACING = 80;
const HORIZONTAL_SPACING = 20; // Espacio mínimo entre nodos hoja

// Función para construir la estructura de datos del árbol
const buildFibTree = (n, id = "root") => {
  // Casos base: Fibonacci(0) = 0, Fibonacci(1) = 1
  if (n === 0) {
    return { 
      val: 0, 
      n: 0, 
      id, 
      children: [], 
      width: 0 
    };
  }
  if (n === 1) {
    return { 
      val: 1, 
      n: 1, 
      id, 
      children: [], 
      width: 0 
    };
  }

  const left = buildFibTree(n - 1, `${id}-L`);
  const right = buildFibTree(n - 2, `${id}-R`);

  return {
    val: left.val + right.val, // La suma de los hijos
    n: n,
    id,
    children: [left, right],
    width: 0 // Se calculará después
  };
};

// Algoritmo para asignar coordenadas (x, y) a cada nodo
const layoutTree = (node, depth = 0) => {
  // Primero procesamos las hojas para saber el ancho requerido
  if (node.children.length === 0) {
    node.width = NODE_RADIUS * 2 + HORIZONTAL_SPACING;
    return node;
  }

  // Procesar hijos recursivamente
  const left = layoutTree(node.children[0], depth + 1);
  const right = layoutTree(node.children[1], depth + 1);

  // El ancho de este nodo es la suma de los anchos de sus hijos
  node.width = left.width + right.width;
  
  return node;
};

// Función para asignar posiciones absolutas X, Y basadas en el ancho calculado
const assignPositions = (node, x, y, nodesList = [], linksList = []) => {
  const currentNode = {
    ...node,
    x: x + node.width / 2, // Centrado en su espacio asignado
    y: y
  };
  
  nodesList.push(currentNode);

  if (node.children.length > 0) {
    const leftChild = node.children[0];
    const rightChild = node.children[1];

    // El hijo izquierdo comienza donde empieza este nodo (x)
    const leftX = x;
    // El hijo derecho comienza después del espacio asignado al hijo izquierdo
    const rightX = x + leftChild.width;

    // Crear enlaces (líneas)
    linksList.push({
      id: `${node.id}-to-${leftChild.id}`,
      x1: currentNode.x,
      y1: currentNode.y + NODE_RADIUS,
      x2: leftX + leftChild.width / 2,
      y2: y + VERTICAL_SPACING - NODE_RADIUS,
      source: currentNode,
      target: leftChild
    });

    linksList.push({
      id: `${node.id}-to-${rightChild.id}`,
      x1: currentNode.x,
      y1: currentNode.y + NODE_RADIUS,
      x2: rightX + rightChild.width / 2,
      y2: y + VERTICAL_SPACING - NODE_RADIUS,
      source: currentNode,
      target: rightChild
    });

    assignPositions(leftChild, leftX, y + VERTICAL_SPACING, nodesList, linksList);
    assignPositions(rightChild, rightX, y + VERTICAL_SPACING, nodesList, linksList);
  }

  return { nodes: nodesList, links: linksList };
};

export default function App() {
  const [n, setN] = useState(5);
  const [scale, setScale] = useState(1);
  const [dragging, setDragging] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 50 });
  const [rel, setRel] = useState({ x: 0, y: 0 }); // Posición relativa del mouse al arrastrar
  
  const containerRef = useRef(null);

  // Generar datos del árbol cuando cambia N
  const treeData = useMemo(() => {
    const rawTree = buildFibTree(n);
    const sizedTree = layoutTree(rawTree);
    const { nodes, links } = assignPositions(sizedTree, 0, 50);
    
    // Centrar el árbol inicialmente
    const totalWidth = sizedTree.width;
    const initialX = (window.innerWidth / 2) - (totalWidth / 2);
    
    return { nodes, links, totalWidth, initialX };
  }, [n]);

  // Efecto para centrar el árbol al cambiar N
  useEffect(() => {
    // Si el contenedor existe, centramos
    if (containerRef.current) {
        const containerWidth = containerRef.current.clientWidth;
        const centerX = (containerWidth / 2) - (treeData.totalWidth / 2);
        setPosition({ x: centerX > 0 ? centerX : 20, y: 50 });
        
        // Ajustar zoom si el árbol es muy grande
        if (treeData.totalWidth > containerWidth) {
           setScale(containerWidth / (treeData.totalWidth + 100));
        } else {
           setScale(1);
        }
    }
  }, [treeData.totalWidth]);

  // Manejadores de eventos para arrastrar (Pan)
  const onMouseDown = (e) => {
    if (e.target.tagName === 'BUTTON' || e.target.tagName === 'INPUT') return;
    setDragging(true);
    setRel({
      x: e.clientX - position.x,
      y: e.clientY - position.y
    });
  };

  const onMouseMove = (e) => {
    if (!dragging) return;
    setPosition({
      x: e.clientX - rel.x,
      y: e.clientY - rel.y
    });
  };

  const onMouseUp = () => {
    setDragging(false);
  };

  return (
    <div 
      className="flex flex-col h-screen bg-slate-50 overflow-hidden font-sans text-slate-800"
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
    >
      {/* Header y Controles */}
      <div className="bg-white p-4 shadow-md z-10 flex flex-wrap gap-4 items-center justify-between border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-indigo-700 flex items-center gap-2">
            <Maximize className="w-5 h-5" />
            Árbol de Fibonacci
          </h1>
          <p className="text-xs text-slate-500">Visualización de llamadas recursivas</p>
        </div>

        <div className="flex items-center gap-6 bg-slate-100 p-2 rounded-lg">
          <div className="flex flex-col">
            <label className="text-xs font-semibold text-slate-500 mb-1">Valor de N: {n}</label>
            <input 
              type="range" 
              min="0" 
              max="7" 
              step="1"
              value={n}
              onChange={(e) => setN(parseInt(e.target.value))}
              className="w-32 h-2 bg-indigo-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
          </div>
          <div className="text-2xl font-bold text-indigo-600 min-w-[3rem] text-center">
             Fib({n}) = {treeData.nodes[0].val}
          </div>
        </div>

        <div className="flex gap-2">
          <button onClick={() => setScale(s => Math.max(0.2, s - 0.1))} className="p-2 hover:bg-slate-100 rounded-full" title="Reducir Zoom">
            <ZoomOut className="w-5 h-5 text-slate-600" />
          </button>
          <button onClick={() => setScale(1)} className="p-2 hover:bg-slate-100 rounded-full" title="Restablecer">
            <RefreshCw className="w-5 h-5 text-slate-600" />
          </button>
          <button onClick={() => setScale(s => Math.min(3, s + 0.1))} className="p-2 hover:bg-slate-100 rounded-full" title="Aumentar Zoom">
            <ZoomIn className="w-5 h-5 text-slate-600" />
          </button>
        </div>
      </div>

      {/* Área de Visualización */}
      <div 
        ref={containerRef}
        className="flex-1 relative cursor-move bg-slate-50 overflow-hidden"
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        style={{ cursor: dragging ? 'grabbing' : 'grab' }}
      >
        {/* Fondo de cuadrícula sutil */}
        <div 
            className="absolute inset-0 opacity-10 pointer-events-none"
            style={{ 
                backgroundImage: 'radial-gradient(#6366f1 1px, transparent 1px)', 
                backgroundSize: '20px 20px',
                transform: `translate(${position.x % 20}px, ${position.y % 20}px)`
            }} 
        />

        <div 
          style={{ 
            transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
            transformOrigin: '0 0',
            transition: dragging ? 'none' : 'transform 0.1s ease-out'
          }}
        >
          <svg 
            width={treeData.totalWidth + 100} 
            height={(n + 1) * VERTICAL_SPACING + 100} 
            className="overflow-visible"
          >
            {/* Definir flechas o marcadores si fuera necesario */}
            <defs>
              <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="2" dy="2" stdDeviation="2" floodOpacity="0.15"/>
              </filter>
            </defs>

            {/* Conexiones (Ramas) */}
            {treeData.links.map(link => (
              <g key={link.id}>
                <line
                  x1={link.x1}
                  y1={link.y1}
                  x2={link.x2}
                  y2={link.y2}
                  stroke="#cbd5e1"
                  strokeWidth="2"
                />
                {/* Etiquetas de las ramas (L/R) opcionales */}
                <text 
                  x={(link.x1 + link.x2) / 2} 
                  y={(link.y1 + link.y2) / 2} 
                  className="text-[10px] fill-slate-400 font-bold"
                  textAnchor="middle"
                  dy="-2"
                >
                  {link.id.includes('-L-') ? '' : ''} 
                  {/* Podríamos poner -1 o -2 aquí si quisiéramos ser muy explícitos */}
                </text>
              </g>
            ))}

            {/* Nodos */}
            {treeData.nodes.map(node => {
              const isBaseCase = node.n <= 1;
              const isRoot = node.id === 'root';
              
              // Colores dinámicos
              let circleFill = isBaseCase ? '#e0e7ff' : '#ffffff'; // Índigo muy claro para hojas
              if (isRoot) circleFill = '#4f46e5'; // Índigo oscuro para raíz
              
              let textFill = isBaseCase ? '#3730a3' : '#1e293b';
              if (isRoot) textFill = '#ffffff';

              let strokeColor = isBaseCase ? '#818cf8' : '#94a3b8';
              if (isRoot) strokeColor = '#4338ca';

              return (
                <g key={node.id} className="transition-all duration-300">
                  {/* Nodo Círculo */}
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={NODE_RADIUS}
                    fill={circleFill}
                    stroke={strokeColor}
                    strokeWidth={isRoot ? 3 : 2}
                    filter="url(#shadow)"
                  />
                  
                  {/* Valor calculado (Resultado) */}
                  <text
                    x={node.x}
                    y={node.y}
                    dy="5"
                    textAnchor="middle"
                    fill={textFill}
                    className="text-sm font-bold select-none"
                    style={{ fontSize: '16px' }}
                  >
                    {node.val}
                  </text>

                  {/* Etiqueta pequeña F(n) arriba del nodo */}
                  <text
                    x={node.x}
                    y={node.y - NODE_RADIUS - 8}
                    textAnchor="middle"
                    className="text-[10px] fill-slate-500 font-medium select-none"
                  >
                    F({node.n})
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Leyenda / Explicación Footer */}
      <div className="bg-white border-t border-slate-200 p-3 text-sm text-slate-600 flex gap-6 justify-center">
         <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-indigo-600"></div>
            <span>Raíz (Resultado Final)</span>
         </div>
         <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full border-2 border-slate-400 bg-white"></div>
            <span>Nodo Intermedio (Suma)</span>
         </div>
         <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-indigo-100 border border-indigo-400"></div>
            <span>Caso Base (0 ó 1)</span>
         </div>
      </div>
    </div>
  );
}