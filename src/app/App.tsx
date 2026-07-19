import { useState, useEffect } from "react";
import {
  FlaskConical, Plus, Pencil, PowerOff, Calendar, Clock, X,
  AlertTriangle, CheckCircle, User, Layers, Shield, Grid3x3,
  PackageSearch, Bell, Check, MapPin, BarChart3, Archive,
  Download, AlertCircle, LayoutDashboard, Users, ChevronRight,
  Beaker, Box, FileText, Activity, ArrowLeft, Wrench,
} from "lucide-react";

// ═══════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════

type Role = "tecnico" | "tesista" | "docente" | "estudiante" | "coordinador";
type EstadoEquipo = "Disponible" | "En Mantenimiento";
type TipoReserva = "Individual" | "Grupal";
type EstadoReserva = "Activa" | "Finalizada" | "Cancelada";
type EstadoCheckout = "Limpio y Operativo" | "Sucio" | "Con Daños";
type TipoSolicitud = "Planificada" | "Urgente";
type EstadoRequisicion = "Pendiente" | "Aprobada" | "Rechazada" | "Recibida" | "Devuelta - Pendiente" | "Cerrada" | "Incidente";
type TipoMovimiento = "Ingreso" | "Egreso" | "Descarte";
type CategoriaInsumo = "Sales" | "Ácidos" | "Hormonas" | "Medios de cultivo" | "Implementos" | "Otros";

interface SysUser { id: string; nombre: string; role: Role; }
type EquipmentPermisos = Record<number, Role[]>;
interface AuditLog { id: number; tecnicoId: string; usuarioAfectadoId: string; cambio: string; timestamp: string; }
interface Equipment {
  id: number; nombre: string; numero: number; descripcion: string;
  estado: EstadoEquipo; activo: boolean; registradoPor: string;
  fechaRegistro: string; ultimaModificacion?: string;
}
interface AvailabilityBlock {
  id: number; equipoId: number; dia: string; horaInicio: string;
  horaFin: string; tipoReserva: TipoReserva; limiteIntegrantes: number | null;
}
interface Notification { id: number; userId: string; mensaje: string; leida: boolean; timestamp: string; }
interface Reservation {
  id: number; equipoId: number; bloqueId: number | null; fecha: string;
  horaInicio: string; horaFin: string; motivo: string; responsable: string;
  responsableId: string; integrantes: string[]; estado: EstadoReserva;
  motivoCancelacion?: string; checkoutEstado?: EstadoCheckout;
  checkoutObservaciones?: string; checklistCompletado?: boolean;
  checklistRespuestas?: Record<string, boolean>;
  cicloFinalizado?: boolean; cicloHora?: string;
}
interface Insumo {
  id: number; nombre: string; unidad: string; stock: number;
  puntoReorden: number; categoria: CategoriaInsumo;
  ubicacion: { anaquelId: number | null; nivelId: number | null; seccionId: number | null };
  lote?: string; fechaCaducidad?: string;
}
interface KardexEntry {
  id: number; insumoId: number; tipo: TipoMovimiento; cantidad: number;
  lote?: string; fechaCaducidad?: string; usuarioId: string; timestamp: string; motivo?: string;
}
interface MaterialPropio {
  id: number; nombre: string; cantidad: number; unidad: string;
  categoria: CategoriaInsumo; esDonacion: boolean;
  propietarioId: string; propietarioNombre: string;
  estado: "Uso Exclusivo" | "Pendiente Aprobación" | "Aprobada al Stock";
}
interface Anaquel { id: number; codigo: string; nombre: string; ubicacionGeneral: string; activo: boolean; }
interface Nivel { id: number; anaquelId: number; numero: number; capacidadMaxSecciones: number; activo: boolean; }
interface Seccion { id: number; nivelId: number; nombre: string; tipoInsumo: CategoriaInsumo; activo: boolean; }
interface Proyecto {
  id: number; nombre: string; tesistaNombre: string; tesistaId: string;
  anaquelId: number | null; nivelId: number | null; activo: boolean;
}
interface Requisicion {
  id: number; insumoId: number; cantidad: number; tipo: TipoSolicitud;
  fechaPlanificada?: string; solicitanteId: string; solicitanteNombre: string;
  estado: EstadoRequisicion; motivoRechazo?: string; estadoInicial?: string;
  estadoFinal?: string; checklistDevolucion?: Record<string, boolean>;
  informeIncidente?: string; timestamp: string;
}

// ── TAXONOMÍA ─────────────────────────────────────────────────────────
interface Taxon {
  id: number;
  dominio: string;
  reino: string;
  subReino: string;
  filaDivision: string;
  clase: string;
  orden: string;
  familia: string;
  subFamilia: string;
  tribu: string;
  subTribu: string;
  genero: string;
  especie: string;
  especieId?: number;
  activo: boolean;
}

// ── CULTIVOS ──────────────────────────────────────────────────────────
type TipoExplante = "Meristemo" | "Hoja" | "Tallo" | "Semilla" | "Raíz" | "Segmento nodal";
type FaseCultivo = "Introducción" | "Multiplicación" | "Enraizamiento" | "Aclimatación" | "Conservación";
type EstadoUnidad = "Saludable" | "Contaminada" | "Descartada" | "Aclimatando";
type EstadoMedio = "validado" | "experimental";
type TipoProyectoCultivo = "tesis" | "investigacion";
type RespuestaFisiologica = "Sin respuesta" | "Germinación" | "Germinación moderada" | "Crecimiento radicular" | "Crecimiento de brotes" | "Listo para multiplicar" | "Listo para aclimatar";

interface Especie {
  id: number; codigoAbrev: string; nombreCientifico: string; nombreComun: string;
  familia: string; ecotipo: string; tipoPlanta: string; cicloVida: string;
  categoria: string; estadoConservacion: string; endemica: boolean; nativa: boolean;
  distribucionNatural: string; importancia: string; activa: boolean;
}
interface PlantaMadre {
  id: number; especieId: number; codigo: string; procedencia: string;
  caracteristicasElite: string; fechaIntroduccion: string; tipoExplante: TipoExplante;
  responsableId: string; ubicacionInvernadero: string; activa: boolean;
}
interface MedioCultivo {
  id: number; codigo: string; nombre: string; componentes: string;
  estado: EstadoMedio; propietarioId?: string; registradoPor: string; fechaRegistro: string;
}
interface LoteSiembra {
  id: number; codigo: string; especieId: number; plantaMadreId: number;
  medioCultivoId: number; faseDesarrollo: FaseCultivo; tipoProyecto: TipoProyectoCultivo;
  fechaSiembra: string; totalUnidades: number; responsableId: string;
  anaquelCodigo: string; activo: boolean;
}
interface UnidadFrasco {
  id: number; loteId: number; codigoUnidad: string; numeroResiembra: number;
  estado: EstadoUnidad; pendienteValidacion: boolean; reportadoPorId?: string; activo: boolean;
}
interface FichaSeguimiento {
  id: number; unidadId: number; loteId: number; fechaRevision: string; diasDesdeSiembra: number;
  contaminacionBacteriana: boolean; contaminacionFungica: boolean; oxidacion: boolean; muerte: boolean;
  respuestaFisiologica: RespuestaFisiologica; observacion: string;
  responsableId: string; pendienteValidacion: boolean;
}

// ═══════════════════════════════════════════════════════════════════
// CONSTANTS & SEED DATA
// ═══════════════════════════════════════════════════════════════════

const TODAY = "2026-07-15";
const WEEK_DATES = ["2026-07-13","2026-07-14","2026-07-15","2026-07-16","2026-07-17","2026-07-18"];
const WEEK_DAYS_LABELS = ["Lun","Mar","Mié","Jue","Vie","Sáb"];
const DAYS_OF_WEEK = ["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"];
const HOURS = ["07:00","08:00","09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00","18:00"];
const CATEGORIAS: CategoriaInsumo[] = ["Sales","Ácidos","Hormonas","Medios de cultivo","Implementos","Otros"];
const ROLE_LABELS: Record<Role, string> = {
  tecnico:"Técnico de Laboratorio", tesista:"Tesista",
  docente:"Docente", estudiante:"Estudiante", coordinador:"Coordinador de Carrera",
};
const CHECKLIST_ITEMS = [
  "Pinzas esterilizadas","Medio de cultivo preparado",
  "Protocolo aprobado por tutor","EPP completo (guantes, bata, lentes)",
  "Área de trabajo descontaminada",
];
const DEV_CHECKLIST = [
  { key:"lavado", label:"Material Lavado" },
  { key:"seco", label:"Material Seco" },
  { key:"esterilizado", label:"Material Esterilizado" },
];

const SEED_USERS: SysUser[] = [
  { id:"USR-01", nombre:"Carlos Medina", role:"tecnico" },
  { id:"USR-02", nombre:"Ana Ríos", role:"tesista" },
  { id:"USR-03", nombre:"Dr. Luis Vega", role:"docente" },
  { id:"USR-04", nombre:"Pedro Salas", role:"estudiante" },
  { id:"USR-05", nombre:"María Torres", role:"tesista" },
  { id:"USR-06", nombre:"Jorge Campos", role:"estudiante" },
  { id:"USR-07", nombre:"Dra. Cristina Mora", role:"coordinador" },
];
const SEED_EQUIPMENT_PERMISOS: EquipmentPermisos = {
  1: ["tecnico","tesista","docente"],
  2: ["tecnico","tesista","docente"],
  3: ["tecnico","tesista","docente","estudiante"],
  4: ["tecnico","tesista","docente","estudiante"],
  5: ["tecnico","tesista","docente","estudiante"],
  6: ["tecnico","tesista","docente","estudiante"],
};
const SEED_EQUIPOS: Equipment[] = [
  { id:1, nombre:"Cabina de Flujo Laminar", numero:1, descripcion:"Cabina clase II tipo A2 para trabajo BSL-2. Filtro HEPA H14, flujo laminar vertical. Ubicación: Sala de Cultivos Celulares — Mesón A.", estado:"Disponible", activo:true, registradoPor:"Carlos Medina", fechaRegistro:"2026-07-01" },
  { id:2, nombre:"Cabina de Flujo Laminar", numero:2, descripcion:"Cabina clase II tipo A2 para trabajo BSL-2. Filtro HEPA H14, flujo laminar vertical. Ubicación: Sala de Cultivos Celulares — Mesón B.", estado:"Disponible", activo:true, registradoPor:"Carlos Medina", fechaRegistro:"2026-07-01" },
  { id:3, nombre:"Autoclave", numero:1, descripcion:"Autoclave vertical 50 L para esterilización de medios, material de vidrio e implementos. Ubicación: Sala de Preparación — Zona de Esterilización.", estado:"Disponible", activo:true, registradoPor:"Carlos Medina", fechaRegistro:"2026-07-01" },
  { id:4, nombre:"Centrífuga", numero:1, descripcion:"Centrífuga refrigerada 15.000 RPM, capacidad 24 × 1.5 mL, rango 0–40 °C. Ubicación: Sala de Análisis — Mesón Central.", estado:"Disponible", activo:true, registradoPor:"Carlos Medina", fechaRegistro:"2026-07-05" },
  { id:5, nombre:"Centrífuga", numero:2, descripcion:"Centrífuga refrigerada 15.000 RPM, capacidad 24 × 1.5 mL, rango 0–40 °C. Ubicación: Sala de Análisis — Mesón Central.", estado:"Disponible", activo:true, registradoPor:"Carlos Medina", fechaRegistro:"2026-07-05" },
  { id:6, nombre:"Centrífuga", numero:3, descripcion:"Centrífuga refrigerada 15.000 RPM, capacidad 24 × 1.5 mL, rango 0–40 °C. Ubicación: Sala de Análisis — Mesón Lateral.", estado:"En Mantenimiento", activo:true, registradoPor:"Carlos Medina", fechaRegistro:"2026-07-05" },
];
const SEED_BLOQUES: AvailabilityBlock[] = [
  { id:1, equipoId:1, dia:"Lunes", horaInicio:"08:00", horaFin:"12:00", tipoReserva:"Individual", limiteIntegrantes:null },
  { id:2, equipoId:2, dia:"Lunes", horaInicio:"14:00", horaFin:"17:00", tipoReserva:"Grupal", limiteIntegrantes:4 },
  { id:3, equipoId:3, dia:"Martes", horaInicio:"07:00", horaFin:"10:00", tipoReserva:"Individual", limiteIntegrantes:null },
];
const SEED_RESERVAS: Reservation[] = [
  { id:1, equipoId:1, bloqueId:1, fecha:"2026-07-15", horaInicio:"09:00", horaFin:"11:00", motivo:"Cultivo celular HeLa", responsable:"Ana Ríos", responsableId:"USR-02", integrantes:[], estado:"Activa" },
  { id:2, equipoId:3, bloqueId:3, fecha:"2026-07-16", horaInicio:"08:00", horaFin:"09:00", motivo:"Esterilización medios", responsable:"Dr. Luis Vega", responsableId:"USR-03", integrantes:[], estado:"Activa" },
  { id:3, equipoId:2, bloqueId:2, fecha:"2026-07-14", horaInicio:"14:00", horaFin:"16:00", motivo:"Ensayo citotoxicidad", responsable:"Ana Ríos", responsableId:"USR-02", integrantes:["USR-05"], estado:"Finalizada", checkoutEstado:"Con Daños", checkoutObservaciones:"Se detectó fuga menor en el filtro HEPA." },
];
const SEED_INSUMOS: Insumo[] = [
  { id:1, nombre:"Guantes de nitrilo (caja)", unidad:"caja", stock:15, puntoReorden:5, categoria:"Implementos", ubicacion:{anaquelId:1,nivelId:1,seccionId:1}, lote:"LT-2025-001", fechaCaducidad:"2027-12-01" },
  { id:2, nombre:"Etanol al 70%", unidad:"litro", stock:3, puntoReorden:5, categoria:"Ácidos", ubicacion:{anaquelId:1,nivelId:2,seccionId:2}, lote:"LT-2025-002", fechaCaducidad:"2026-10-01" },
  { id:3, nombre:"Agar LB", unidad:"gramo", stock:200, puntoReorden:100, categoria:"Medios de cultivo", ubicacion:{anaquelId:2,nivelId:3,seccionId:3}, lote:"LT-2025-003", fechaCaducidad:"2028-01-01" },
  { id:4, nombre:"Tubos Falcon 50 mL", unidad:"unidad", stock:60, puntoReorden:20, categoria:"Implementos", ubicacion:{anaquelId:1,nivelId:1,seccionId:1}, lote:"LT-2025-004" },
  { id:5, nombre:"Micropipeta 1000 µL", unidad:"unidad", stock:4, puntoReorden:2, categoria:"Implementos", ubicacion:{anaquelId:2,nivelId:3,seccionId:null} },
  { id:6, nombre:"Sales MS (Murashige & Skoog)", unidad:"gramo", stock:45, puntoReorden:80, categoria:"Sales", ubicacion:{anaquelId:2,nivelId:4,seccionId:4}, lote:"LT-2024-010", fechaCaducidad:"2026-08-01" },
];
const SEED_KARDEX: KardexEntry[] = [
  { id:1, insumoId:1, tipo:"Ingreso", cantidad:20, lote:"LT-2025-001", fechaCaducidad:"2027-12-01", usuarioId:"USR-01", timestamp:"2026-07-01 09:00" },
  { id:2, insumoId:3, tipo:"Egreso", cantidad:50, usuarioId:"USR-01", timestamp:"2026-07-14 11:30", motivo:"Requisición USR-03" },
];
const SEED_ANAQUELES: Anaquel[] = [
  { id:1, codigo:"B1", nombre:"Estante B1", ubicacionGeneral:"Bodega 1", activo:true },
  { id:2, codigo:"CC-L", nombre:"Rack Cuarto Crecimiento", ubicacionGeneral:"Cuarto de Crecimiento", activo:true },
];
const SEED_NIVELES: Nivel[] = [
  { id:1, anaquelId:1, numero:1, capacidadMaxSecciones:3, activo:true },
  { id:2, anaquelId:1, numero:2, capacidadMaxSecciones:3, activo:true },
  { id:3, anaquelId:2, numero:1, capacidadMaxSecciones:4, activo:true },
  { id:4, anaquelId:2, numero:2, capacidadMaxSecciones:4, activo:true },
];
const SEED_SECCIONES: Seccion[] = [
  { id:1, nivelId:1, nombre:"Izq", tipoInsumo:"Implementos", activo:true },
  { id:2, nivelId:2, nombre:"Der", tipoInsumo:"Ácidos", activo:true },
  { id:3, nivelId:3, nombre:"Centro", tipoInsumo:"Medios de cultivo", activo:true },
  { id:4, nivelId:4, nombre:"Izq", tipoInsumo:"Sales", activo:true },
];
const SEED_PROYECTOS: Proyecto[] = [
  { id:1, nombre:"Micropropagación de orquídeas", tesistaNombre:"Ana Ríos", tesistaId:"USR-02", anaquelId:2, nivelId:3, activo:true },
  { id:2, nombre:"Regeneración de Solanum tuberosum", tesistaNombre:"María Torres", tesistaId:"USR-05", anaquelId:null, nivelId:null, activo:true },
];
const SEED_MATERIALES: MaterialPropio[] = [
  { id:1, nombre:"Frascos de vidrio 500mL", cantidad:12, unidad:"unidad", categoria:"Implementos", esDonacion:false, propietarioId:"USR-02", propietarioNombre:"Ana Ríos", estado:"Uso Exclusivo" },
  { id:2, nombre:"Hormona BAP 6-Benciladenina", cantidad:5, unidad:"gramo", categoria:"Hormonas", esDonacion:true, propietarioId:"USR-03", propietarioNombre:"Dr. Luis Vega", estado:"Pendiente Aprobación" },
];
// ── TAXONOMÍA SEED DATA ──────────────────────────────────────────────
const SEED_TAXONES: Taxon[] = [
  {
    id: 1, especieId: 1, activo: true,
    dominio:"Eukaryota", reino:"Plantae", subReino:"Viridiplantae",
    filaDivision:"Tracheophyta", clase:"Magnoliopsida", orden:"Asterales",
    familia:"Asteraceae", subFamilia:"Asteroideae", tribu:"Anthemideae", subTribu:"Chrysantheminae",
    genero:"Chrysanthemum", especie:"Chrysanthemum morifolium",
  },
  {
    id: 2, especieId: 2, activo: true,
    dominio:"Eukaryota", reino:"Plantae", subReino:"Viridiplantae",
    filaDivision:"Tracheophyta", clase:"Magnoliopsida", orden:"Lamiales",
    familia:"Lamiaceae", subFamilia:"Nepetoideae", tribu:"Mentheae", subTribu:"",
    genero:"Clinopodium", especie:"Clinopodium nubigenum",
  },
  {
    id: 3, especieId: 3, activo: true,
    dominio:"Eukaryota", reino:"Plantae", subReino:"Viridiplantae",
    filaDivision:"Tracheophyta", clase:"Magnoliopsida", orden:"Malpighiales",
    familia:"Malpighiaceae", subFamilia:"", tribu:"", subTribu:"",
    genero:"Stigmaphyllon", especie:"Stigmaphyllon sp.",
  },
];

// ── CULTIVOS SEED DATA ───────────────────────────────────────────────
const SEED_ESPECIES: Especie[] = [
  { id:1, codigoAbrev:"Chry", nombreCientifico:"Chrysanthemum morifolium", nombreComun:"Crisantemo", familia:"Asteraceae", ecotipo:"xx", tipoPlanta:"Herbácea", cicloVida:"Perenne", categoria:"Ornamental", estadoConservacion:"NE", endemica:false, nativa:false, distribucionNatural:"Este de Asia (China, Japón); cultivada mundialmente.", importancia:"Planta ornamental de alta importancia hortícola. Usada en mejoramiento genético, propagación in vitro y conservación de germoplasma.", activa:true },
  { id:2, codigoAbrev:"C-NUB", nombreCientifico:"Clinopodium nubigenum", nombreComun:"Sunfo / Poleo de Páramo", familia:"Lamiaceae", ecotipo:"PAR", tipoPlanta:"Herbácea rastrera", cicloVida:"Perenne", categoria:"Medicinal", estadoConservacion:"LC", endemica:false, nativa:true, distribucionNatural:"Páramos andinos de Ecuador, Perú y Colombia.", importancia:"Planta medicinal con propiedades antiinflamatorias y digestivas. Relevante para conservación de germoplasma de páramo.", activa:true },
  { id:3, codigoAbrev:"Stig", nombreCientifico:"Stigmaphyllon sp.", nombreComun:"Dorstenias / Orquídea", familia:"Malpighiaceae", ecotipo:"xx", tipoPlanta:"Liana", cicloVida:"Perenne", categoria:"Ornamental / Forestal", estadoConservacion:"NT", endemica:true, nativa:true, distribucionNatural:"Bosques nublados del Ecuador.", importancia:"Especie en seguimiento para conservación de colecciones históricas del laboratorio.", activa:true },
];
const SEED_PLANTAS_MADRE: PlantaMadre[] = [
  { id:1, especieId:1, codigo:"PM1", procedencia:"Laboratorio de Biotecnología Vegetal – UTN", caracteristicasElite:"Flores grandes, coloración amarilla intensa, alta productividad de brotes, resistente a plagas comunes.", fechaIntroduccion:"2026-04-28", tipoExplante:"Meristemo", responsableId:"USR-03", ubicacionInvernadero:"Invernadero UTN — Maceta A3", activa:true },
  { id:2, especieId:2, codigo:"PM1", procedencia:"Páramo El Ángel — Carchi, Ecuador", caracteristicasElite:"Cobertura densa, alto contenido de aceites esenciales, origen altitudinal 3.800 msnm.", fechaIntroduccion:"2026-03-15", tipoExplante:"Segmento nodal", responsableId:"USR-01", ubicacionInvernadero:"Invernadero UTN — Maceta B1", activa:true },
  { id:3, especieId:3, codigo:"PM1", procedencia:"Colección histórica UTN (año 2010)", caracteristicasElite:"Registro histórico sin pérdida de viabilidad tras 15 años. Trazabilidad parcial.", fechaIntroduccion:"2026-05-10", tipoExplante:"Hoja", responsableId:"USR-01", ubicacionInvernadero:"Cuarto de Colecciones — Anaquel L3", activa:true },
];
const SEED_MEDIOS_CULTIVO: MedioCultivo[] = [
  { id:1, codigo:"MS1", nombre:"Murashige & Skoog Completo", componentes:"Sales MS completas (4.4 g/L), Sacarosa 30 g/L, Agar 7 g/L, pH 5.8", estado:"validado", registradoPor:"Carlos Medina", fechaRegistro:"2026-01-10" },
  { id:2, codigo:"MS5", nombre:"MS Modificado para Multiplicación", componentes:"Sales MS 4.4 g/L, BAP 1 mg/L, ANA 0.1 mg/L, Sacarosa 30 g/L, Agar 7 g/L, pH 5.8", estado:"validado", registradoPor:"Carlos Medina", fechaRegistro:"2026-01-10" },
  { id:3, codigo:"MS-ENR", nombre:"MS Enraizamiento", componentes:"Sales MS 1/2 conc., AIB 2 mg/L, Sacarosa 20 g/L, Agar 7 g/L, pH 5.7", estado:"validado", registradoPor:"Carlos Medina", fechaRegistro:"2026-02-05" },
  { id:4, codigo:"EXP-BAP2", nombre:"Experimental BAP 2mg/L (Ana Ríos)", componentes:"Sales MS 4.4 g/L, BAP 2 mg/L, Kinetina 0.5 mg/L, Sacarosa 30 g/L, Agar 7 g/L", estado:"experimental", propietarioId:"USR-02", registradoPor:"Ana Ríos", fechaRegistro:"2026-06-20" },
];
const SEED_LOTES: LoteSiembra[] = [
  { id:1, codigo:"Chry-xx-L01", especieId:1, plantaMadreId:1, medioCultivoId:1, faseDesarrollo:"Introducción", tipoProyecto:"tesis", fechaSiembra:"2026-04-28", totalUnidades:5, responsableId:"USR-02", anaquelCodigo:"CC-L · Piso 2", activo:true },
  { id:2, codigo:"Chry-xx-L02", especieId:1, plantaMadreId:1, medioCultivoId:2, faseDesarrollo:"Multiplicación", tipoProyecto:"tesis", fechaSiembra:"2026-05-20", totalUnidades:13, responsableId:"USR-02", anaquelCodigo:"CC-L · Piso 2", activo:true },
  { id:3, codigo:"C-NUB-PAR-L01", especieId:2, plantaMadreId:2, medioCultivoId:1, faseDesarrollo:"Introducción", tipoProyecto:"investigacion", fechaSiembra:"2026-06-10", totalUnidades:8, responsableId:"USR-01", anaquelCodigo:"CC-L · Piso 4", activo:true },
];
const _buildUnidades = (): UnidadFrasco[] => {
  const u: UnidadFrasco[] = [];
  // Lote 1 — 5 unidades R0, todas contaminadas (fúngica) pero vivas
  for (let i=1;i<=5;i++) u.push({ id:u.length+1, loteId:1, codigoUnidad:`Chry-xx-L01-R0-U${String(i).padStart(4,"0")}-28042026`, numeroResiembra:0, estado:"Contaminada", pendienteValidacion:false, activo:true });
  // Lote 2 — 13 unidades R1, saludables
  for (let i=1;i<=13;i++) u.push({ id:u.length+1, loteId:2, codigoUnidad:`Chry-XX-L01-R1-U${String(i).padStart(4,"0")}-20052026`, numeroResiembra:1, estado:"Saludable", pendienteValidacion:false, activo:true });
  // Lote 3 — 8 unidades R0, mayoría saludable, una pendiente
  for (let i=1;i<=8;i++) u.push({ id:u.length+1, loteId:3, codigoUnidad:`C-NUB-PAR-L01-R0-U${String(i).padStart(4,"0")}-10062026`, numeroResiembra:0, estado: i===5?"Contaminada":"Saludable", pendienteValidacion: i===5, reportadoPorId: i===5?"USR-04":undefined, activo:true });
  return u;
};
const SEED_UNIDADES: UnidadFrasco[] = _buildUnidades();
const SEED_FICHAS: FichaSeguimiento[] = [
  { id:1, unidadId:1, loteId:1, fechaRevision:"2026-05-05", diasDesdeSiembra:7, contaminacionBacteriana:false, contaminacionFungica:false, oxidacion:false, muerte:false, respuestaFisiologica:"Germinación", observacion:"", responsableId:"USR-02", pendienteValidacion:false },
  { id:2, unidadId:1, loteId:1, fechaRevision:"2026-05-12", diasDesdeSiembra:14, contaminacionBacteriana:false, contaminacionFungica:true, oxidacion:false, muerte:false, respuestaFisiologica:"Germinación moderada", observacion:"Contaminación fúngica en el medio, presumiblemente por mal uso de la cámara en resiembra. Sin embargo no frenó el crecimiento.", responsableId:"USR-02", pendienteValidacion:false },
];

const SEED_REQUISICIONES: Requisicion[] = [
  { id:1, insumoId:1, cantidad:2, tipo:"Planificada", solicitanteId:"USR-02", solicitanteNombre:"Ana Ríos", estado:"Pendiente", timestamp:"2026-07-14 09:00" },
  { id:2, insumoId:3, cantidad:50, tipo:"Urgente", solicitanteId:"USR-03", solicitanteNombre:"Dr. Luis Vega", estado:"Cerrada", timestamp:"2026-07-10 11:30" },
];

// ═══════════════════════════════════════════════════════════════════
// SMALL UI COMPONENTS
// ═══════════════════════════════════════════════════════════════════

function Badge({ color, children }: { color: string; children: React.ReactNode }) {
  return <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${color}`}>{children}</span>;
}

function Modal({ children, onClose, wide }: { children: React.ReactNode; onClose: () => void; wide?: boolean }) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className={`bg-white border border-border rounded-xl shadow-2xl relative ${wide ? "w-full max-w-2xl" : "w-full max-w-md"}`}>
        <button onClick={onClose} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors z-10"><X size={15}/></button>
        {children}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-muted-foreground uppercase tracking-widest mb-1.5">{label}</label>
      {children}
    </div>
  );
}

function PageHeader({ title, sub, onBack }: { title: string; sub: string; onBack?: () => void }) {
  return (
    <div className="flex items-start gap-3">
      {onBack && (
        <button onClick={onBack} className="mt-0.5 p-1.5 rounded-lg hover:bg-border transition-colors text-muted-foreground hover:text-foreground">
          <ArrowLeft size={16}/>
        </button>
      )}
      <div>
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
        <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
      </div>
    </div>
  );
}

function IconBtn({ onClick, title, red, children }: { onClick: () => void; title: string; red?: boolean; children: React.ReactNode }) {
  return <button onClick={onClick} title={title} className={`p-1.5 rounded-md transition-all text-muted-foreground ${red ? "hover:bg-red-100 hover:text-red-600" : "hover:bg-green-50 hover:text-primary"}`}>{children}</button>;
}

function EstadoBadge({ estado }: { estado: string }) {
  const map: Record<string, string> = {
    "Disponible":"bg-green-100 text-green-700",
    "En Mantenimiento":"bg-amber-100 text-amber-700",
    "Inactivo":"bg-gray-100 text-gray-500",
  };
  return (
    <Badge color={map[estado] ?? "bg-gray-100 text-gray-500"}>
      <span className={`w-1.5 h-1.5 rounded-full inline-block ${estado==="Disponible" ? "bg-green-500" : estado==="En Mantenimiento" ? "bg-amber-500" : "bg-gray-400"}`}/>
      {estado}
    </Badge>
  );
}

function Restricted({ msg }: { msg: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-3">
      <AlertTriangle size={28} className="text-amber-500"/>
      <p className="text-sm text-muted-foreground text-center max-w-sm">{msg}</p>
    </div>
  );
}

const inputCls = "w-full px-3 py-2.5 rounded-lg bg-white border border-border text-foreground text-sm outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/20 placeholder:text-muted-foreground";
const btnPrimary = "px-4 py-2.5 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed";
const btnGhost = "px-4 py-2.5 rounded-lg border border-border text-sm text-muted-foreground hover:text-foreground hover:bg-secondary transition-all";

// ═══════════════════════════════════════════════════════════════════
// SHARED PROPS TYPE
// ═══════════════════════════════════════════════════════════════════

interface SharedProps {
  role: Role; currentUser: SysUser;
  equipos: Equipment[]; setEquipos: React.Dispatch<React.SetStateAction<Equipment[]>>;
  bloques: AvailabilityBlock[]; setBloques: React.Dispatch<React.SetStateAction<AvailabilityBlock[]>>;
  reservas: Reservation[]; setReservas: React.Dispatch<React.SetStateAction<Reservation[]>>;
  sysUsers: SysUser[]; setSysUsers: React.Dispatch<React.SetStateAction<SysUser[]>>;
  equipmentPermisos: EquipmentPermisos; setEquipmentPermisos: React.Dispatch<React.SetStateAction<EquipmentPermisos>>;
  insumos: Insumo[]; setInsumos: React.Dispatch<React.SetStateAction<Insumo[]>>;
  kardex: KardexEntry[]; setKardex: React.Dispatch<React.SetStateAction<KardexEntry[]>>;
  materiales: MaterialPropio[]; setMateriales: React.Dispatch<React.SetStateAction<MaterialPropio[]>>;
  anaqueles: Anaquel[]; setAnaqueles: React.Dispatch<React.SetStateAction<Anaquel[]>>;
  niveles: Nivel[]; setNiveles: React.Dispatch<React.SetStateAction<Nivel[]>>;
  secciones: Seccion[]; setSecciones: React.Dispatch<React.SetStateAction<Seccion[]>>;
  proyectos: Proyecto[]; setProyectos: React.Dispatch<React.SetStateAction<Proyecto[]>>;
  requisiciones: Requisicion[]; setRequisiciones: React.Dispatch<React.SetStateAction<Requisicion[]>>;
  auditLog: AuditLog[]; setAuditLog: React.Dispatch<React.SetStateAction<AuditLog[]>>;
  notifications: Notification[]; setNotifications: React.Dispatch<React.SetStateAction<Notification[]>>;
  showToast: (msg: string, type?: "ok" | "err" | "warn") => void;
  pushNotif: (userId: string, mensaje: string) => void;
  // taxonomía
  taxones: Taxon[]; setTaxones: React.Dispatch<React.SetStateAction<Taxon[]>>;
  // cultivos
  especies: Especie[]; setEspecies: React.Dispatch<React.SetStateAction<Especie[]>>;
  plantasMadre: PlantaMadre[]; setPlantasMadre: React.Dispatch<React.SetStateAction<PlantaMadre[]>>;
  mediosCultivo: MedioCultivo[]; setMediosCultivo: React.Dispatch<React.SetStateAction<MedioCultivo[]>>;
  lotes: LoteSiembra[]; setLotes: React.Dispatch<React.SetStateAction<LoteSiembra[]>>;
  unidades: UnidadFrasco[]; setUnidades: React.Dispatch<React.SetStateAction<UnidadFrasco[]>>;
  fichas: FichaSeguimiento[]; setFichas: React.Dispatch<React.SetStateAction<FichaSeguimiento[]>>;
}

// ═══════════════════════════════════════════════════════════════════
// NAVIGATION TYPES
// ═══════════════════════════════════════════════════════════════════

type SidebarSection = "dashboard" | "zona-trabajo" | "cultivos" | "inventario" | "bio-config" | "talento-humano";
type MainTab = "equipos"|"disponibilidad"|"reservas"|"calendario"|"mis-reservas"|"usuarios"|"inventario"|"espacios"|"reportes"|"requisiciones"|"cult-taxonomia"|"cult-especies"|"cult-plantas"|"cult-lotes"|"cult-seguimiento"|"cult-mapa"|"cult-cuaderno";

// ═══════════════════════════════════════════════════════════════════
// MODULE LANDING PAGE
// ═══════════════════════════════════════════════════════════════════

interface ModuleCard {
  id: MainTab;
  title: string;
  description: string;
  icon: React.ReactNode;
  iconBg: string;
  roles?: Role[];
  step?: number;
  tag?: string;
  tagColor?: string;
}

// ─── Flujo de proceso visual (flecha horizontal) ────────────────────
function FlujoProceso({ pasos, onEnter }: {
  pasos: { id: MainTab; label: string; sub: string; icon: React.ReactNode; color: string }[];
  onEnter: (tab: MainTab) => void;
}) {
  return (
    <div className="bg-white border border-border rounded-xl p-5 shadow-sm mb-6">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4">Flujo de proceso — sigue estos pasos en orden</p>
      <div className="flex items-start gap-0 overflow-x-auto pb-1">
        {pasos.map((p, i) => (
          <div key={p.id} className="flex items-start shrink-0">
            <button onClick={() => onEnter(p.id)} className="flex flex-col items-center gap-2 w-32 group">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center relative transition-transform group-hover:scale-105 ${p.color}`}>
                {p.icon}
                <span className="absolute -top-2 -left-2 w-5 h-5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center shadow">{i + 1}</span>
              </div>
              <div className="text-center">
                <p className="text-xs font-semibold text-foreground leading-tight">{p.label}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">{p.sub}</p>
              </div>
            </button>
            {i < pasos.length - 1 && (
              <div className="flex items-center mt-4 shrink-0 px-1">
                <ChevronRight size={16} className="text-muted-foreground/40"/>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function CultivosStatsPanel({ stats, onEnter }: {
  stats: { totalUnidades: number; totalEspecies: number; totalPlantasMadre: number; lotesActivos: number; saludablesCount: number; contaminadasCount: number; eficienciaPromedio: number; alertasR10: number; contaminacionPendiente: number };
  onEnter: (tab: MainTab) => void;
}) {
  const total = stats.totalUnidades;
  const saludPct = total === 0 ? 0 : Math.round((stats.saludablesCount / total) * 100);
  const contamPct = total === 0 ? 0 : Math.round((stats.contaminadasCount / total) * 100);
  const otrosPct = Math.max(0, 100 - saludPct - contamPct);

  const kpis = [
    { label: "Plantas In Vitro", value: total, icon: <FlaskConical size={20}/>, color: "text-emerald-600", bg: "bg-emerald-50", tab: "cult-seguimiento" as MainTab },
    { label: "Especies",         value: stats.totalEspecies, icon: <Box size={20}/>, color: "text-purple-600", bg: "bg-purple-50", tab: "cult-especies" as MainTab },
    { label: "Plantas Madre",    value: stats.totalPlantasMadre, icon: <Layers size={20}/>, color: "text-teal-600", bg: "bg-teal-50", tab: "cult-plantas" as MainTab },
    { label: "Lotes Activos",    value: stats.lotesActivos, icon: <Beaker size={20}/>, color: "text-blue-600", bg: "bg-blue-50", tab: "cult-lotes" as MainTab },
  ];

  return (
    <div className="bg-white border border-border rounded-xl shadow-sm p-5 space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Resumen de Cultivos</p>
        {stats.alertasR10 > 0 && (
          <span className="flex items-center gap-1 text-xs bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full font-medium">
            <AlertTriangle size={11}/> {stats.alertasR10} frascos R≥8
          </span>
        )}
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {kpis.map((k) => (
          <button key={k.label} onClick={() => onEnter(k.tab)}
            className="flex flex-col items-start gap-2 p-3 rounded-xl border border-border hover:border-primary/30 hover:shadow-sm transition-all group bg-background/50">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${k.bg} ${k.color}`}>{k.icon}</div>
            <div>
              <p className="text-2xl font-bold text-foreground leading-none">{k.value}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">{k.label}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Health bar */}
      {total > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Estado de frascos</span>
            <span>Eficiencia promedio: <strong className="text-foreground">{stats.eficienciaPromedio}%</strong></span>
          </div>
          <div className="flex h-3 rounded-full overflow-hidden gap-0.5">
            {saludPct > 0 && <div className="bg-emerald-400 transition-all" style={{ width: `${saludPct}%` }}/>}
            {contamPct > 0 && <div className="bg-red-400 transition-all" style={{ width: `${contamPct}%` }}/>}
            {otrosPct > 0 && <div className="bg-gray-200 transition-all" style={{ width: `${otrosPct}%` }}/>}
          </div>
          <div className="flex gap-4 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-400 inline-block"/>{saludPct}% saludables ({stats.saludablesCount})</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-400 inline-block"/>{contamPct}% contaminados ({stats.contaminadasCount})</span>
            {otrosPct > 0 && <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-gray-300 inline-block"/>{otrosPct}% otros</span>}
          </div>
        </div>
      )}

      {total === 0 && (
        <div className="text-center py-4 text-sm text-muted-foreground">
          Sin frascos activos. Crea un lote de siembra para comenzar.
        </div>
      )}

      {stats.contaminacionPendiente > 0 && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-xs text-red-700">
          <AlertCircle size={13}/> {stats.contaminacionPendiente} frasco(s) con contaminación pendiente de validación
        </div>
      )}
    </div>
  );
}

function ModuleLanding({
  section, role, onEnter, stats,
}: {
  section: SidebarSection;
  role: Role;
  onEnter: (tab: MainTab) => void;
  stats: { equipos: number; reservasHoy: number; insumosLow: number; requisPendientes: number; lotesActivos: number; eficienciaPromedio: number; alertasR10: number; contaminacionPendiente: number; totalUnidades: number; totalEspecies: number; totalPlantasMadre: number; saludablesCount: number; contaminadasCount: number };
}) {
  const sectionMeta: Record<SidebarSection, { title: string; subtitle: string; desc?: string; cards: ModuleCard[] }> = {
    dashboard: { title: "Dashboard", subtitle: "", cards: [] },
    "zona-trabajo": {
      title: "Zona de Trabajo",
      subtitle: "Reserva y gestión de equipos del laboratorio",
      desc: "Para usar un equipo: primero el técnico configura los horarios disponibles, luego tú haces tu reserva y la gestionas desde 'Mis Reservas'.",
      cards: [
        { id:"equipos",       title:"Catálogo de Equipos",      description:"Ver todos los equipos registrados, su estado y especificaciones técnicas.",    icon:<Layers size={24}/>,    iconBg:"bg-teal-50 text-teal-600",   step:1, tag:"Técnico / Ver todos", tagColor:"bg-teal-50 text-teal-700" },
        { id:"disponibilidad",title:"Horarios Disponibles",     description:"El técnico define qué días y horas están habilitados para reservar cada equipo.", icon:<Grid3x3 size={24}/>,   iconBg:"bg-blue-50 text-blue-600",   step:2, tag:"Solo técnico", tagColor:"bg-blue-50 text-blue-700", roles:["tecnico"] },
        { id:"reservas",      title:"Hacer una Reserva",        description:"Selecciona equipo, fecha y hora. Puedes agregar compañeros de grupo.",          icon:<Plus size={24}/>,      iconBg:"bg-green-50 text-green-600", step:3, tag:"Tesistas y Docentes", tagColor:"bg-green-50 text-green-700", roles:["tesista","docente"] },
        { id:"calendario",    title:"Ver Calendario",           description:"Mira qué equipos están reservados por semana. Útil antes de hacer tu reserva.",  icon:<Calendar size={24}/>,  iconBg:"bg-violet-50 text-violet-600",step:4, tag:"Todos pueden ver" },
        { id:"mis-reservas",  title:"Mis Reservas",             description:"Gestiona tus reservas activas. Al terminar, registra el check-out del equipo.",  icon:<Clock size={24}/>,     iconBg:"bg-orange-50 text-orange-600",step:5, tag:"Tu historial personal" },
      ],
    },
    cultivos: {
      title: "Gestión de Cultivos In Vitro",
      subtitle: "Trazabilidad completa del proceso de micropropagación vegetal",
      desc: "El proceso empieza con registrar la especie, luego la planta madre de donde vienen los explantes, después crear el lote de siembra con sus frascos, y finalmente monitorear cada frasco. El Cuaderno Digital guarda automáticamente todas tus observaciones.",
      cards: [
        { id:"cult-taxonomia",  title:"0. Taxonomía",              description:"Registra el árbol evolutivo completo: Dominio → Reino → Filo → Clase → Orden → Familia → Género → Especie.", icon:<Box size={24}/>, iconBg:"bg-purple-50 text-purple-600", step:0, tag:"Base científica del catálogo", tagColor:"bg-purple-50 text-purple-700" },
        { id:"cult-especies",   title:"1. Catálogo de Especies",   description:"Registra la especie con su nombre científico y código de trazabilidad. Vincula a su clasificación taxonómica.", icon:<FlaskConical size={24}/>, iconBg:"bg-emerald-50 text-emerald-600", step:1, tag:"Primer paso operativo", tagColor:"bg-emerald-50 text-emerald-700" },
        { id:"cult-plantas",    title:"2. Planta Madre",           description:"Registra el espécimen élite del invernadero del que van a salir todos los explantes del cultivo.",   icon:<Layers size={24}/>,      iconBg:"bg-teal-50 text-teal-600",     step:2, tag:"Técnico y Docente", tagColor:"bg-teal-50 text-teal-700", roles:["tecnico","docente"] },
        { id:"cult-lotes",      title:"3. Lotes y Frascos",        description:"Crea el lote de siembra. El sistema genera automáticamente todos los frascos con sus códigos únicos.",icon:<Beaker size={24}/>,       iconBg:"bg-blue-50 text-blue-600",     step:3, tag:"Se generan N frascos", tagColor:"bg-blue-50 text-blue-700" },
        { id:"cult-seguimiento",title:"4. Monitoreo por Frasco",   description:"Revisión periódica: marca contaminaciones, oxidación, respuesta fisiológica. El sistema calcula la eficiencia.", icon:<Activity size={24}/>, iconBg:"bg-violet-50 text-violet-600", step:4, tag:"Revisión periódica", tagColor:"bg-violet-50 text-violet-700" },
        { id:"cult-mapa",       title:"Mapa de Anaqueles",         description:"Vista visual de los estantes del cuarto de crecimiento. Ver qué lote está en cada nivel.",            icon:<MapPin size={24}/>,      iconBg:"bg-rose-50 text-rose-600",     tag:"Vista de ubicación física" },
        { id:"cult-cuaderno",   title:"Cuaderno Digital",          description:"Todas las observaciones de seguimiento en orden cronológico. El diario de laboratorio digital.",      icon:<FileText size={24}/>,    iconBg:"bg-orange-50 text-orange-600", tag:"Generado automáticamente" },
      ],
    },
    inventario: {
      title: "Gestión de Inventario",
      subtitle: "Control de insumos, reactivos y materiales del laboratorio",
      desc: "Aquí controlas todo lo material: el stock de reactivos e implementos, los espacios físicos de almacenamiento, y las solicitudes de materiales.",
      cards: [
        { id:"inventario",   title:"Insumos y Stock",      description:"Ver stock, registrar ingresos/egresos (Kardex) y gestionar materiales propios de tesis.", icon:<Beaker size={24}/>,       iconBg:"bg-cyan-50 text-cyan-600",   step:1, tag:"Stock y Kardex" },
        { id:"espacios",     title:"Espacios Físicos",     description:"Administra anaqueles, niveles y secciones de almacenamiento. Asigna espacios a proyectos.", icon:<MapPin size={24}/>,       iconBg:"bg-rose-50 text-rose-600",   step:2, tag:"Solo técnico", roles:["tecnico"] },
        { id:"requisiciones",title:"Solicitudes (Kardex)", description:"Pide materiales al técnico. Sigue el estado de tu solicitud hasta que sea aprobada y entregada.", icon:<PackageSearch size={24}/>, iconBg:"bg-amber-50 text-amber-600", step:3, tag:"Todos pueden solicitar" },
      ],
    },
    "bio-config": {
      title: "Configuración Biológica",
      subtitle: "Reportes, logbook de incidencias y análisis de consumo",
      desc: "Sección exclusiva para el técnico y coordinador. Aquí se revisan las incidencias reportadas durante check-out de equipos y las solicitudes.",
      cards: [
        { id:"reportes", title:"Logbook y Análisis de Consumo", description:"Revisa incidencias (daños, devoluciones), calcula consumo de reactivos por período y exporta reportes.", icon:<BarChart3 size={28}/>, iconBg:"bg-emerald-50 text-emerald-600", roles:["tecnico","coordinador"] },
      ],
    },
    "talento-humano": {
      title: "Talento Humano",
      subtitle: "Control de acceso y permisos por equipo",
      desc: "El técnico administra qué roles pueden reservar cada equipo del laboratorio.",
      cards: [
        { id:"usuarios", title:"Permisos de Reserva por Equipo", description:"Define qué roles (tesista, docente, estudiante) pueden reservar cada equipo específico.", icon:<Shield size={28}/>, iconBg:"bg-indigo-50 text-indigo-600", roles:["tecnico"] },
      ],
    },
  };

  const meta = sectionMeta[section];
  const visibleCards = meta.cards.filter((c) => !c.roles || c.roles.includes(role));

  if (section === "dashboard") {
    return <DashboardView stats={stats} role={role} onEnter={onEnter}/>;
  }

  // Flujo para zona de trabajo
  const zonaFlujo = [
    { id:"equipos" as MainTab,       label:"Ver Equipos",     sub:"Conoce el lab",       icon:<Layers size={18}/>,   color:"bg-teal-50 text-teal-600" },
    { id:"calendario" as MainTab,    label:"Ver Calendario",  sub:"Revisa disponibilidad",icon:<Calendar size={18}/>, color:"bg-violet-50 text-violet-600" },
    { id:"reservas" as MainTab,      label:"Hacer Reserva",   sub:"Pide tu turno",       icon:<Plus size={18}/>,     color:"bg-green-50 text-green-600", },
    { id:"mis-reservas" as MainTab,  label:"Mis Reservas",    sub:"Gestiona y check-out", icon:<Clock size={18}/>,   color:"bg-orange-50 text-orange-600" },
  ];

  const mainCards = visibleCards.filter(c => c.step !== undefined);
  const toolCards = visibleCards.filter(c => c.step === undefined);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground" style={{ fontFamily:"'Fraunces', serif" }}>{meta.title}</h1>
        {meta.desc && <p className="text-sm text-muted-foreground mt-1 max-w-2xl">{meta.desc}</p>}
      </div>

      {/* ── CULTIVOS: layout fiel al diseño Figma ── */}
      {section === "cultivos" && (() => {
        const pasos = [
          { id:"cult-taxonomia" as MainTab, label:"Taxonomía",      sub:"Árbol evolutivo",     icon:<Box size={18}/>,          bg:"bg-purple-50",  iconColor:"text-purple-600" },
          { id:"cult-especies" as MainTab,  label:"Especie",         sub:"Nombre + código",     icon:<FlaskConical size={18}/>, bg:"bg-emerald-50", iconColor:"text-emerald-600" },
          { id:"cult-plantas" as MainTab,   label:"Planta Madre",    sub:"Espécimen élite",     icon:<Layers size={18}/>,       bg:"bg-teal-50",    iconColor:"text-teal-600" },
          { id:"cult-lotes" as MainTab,     label:"Lote + Frascos",  sub:"Siembra in vitro",    icon:<Beaker size={18}/>,       bg:"bg-blue-50",    iconColor:"text-blue-600" },
          { id:"cult-seguimiento" as MainTab,label:"Monitoreo",      sub:"Revisión periódica",  icon:<Activity size={18}/>,     bg:"bg-violet-50",  iconColor:"text-violet-600" },
          { id:"cult-cuaderno" as MainTab,  label:"Fichas de Seguimiento", sub:"Observaciones", icon:<FileText size={18}/>,     bg:"bg-orange-50",  iconColor:"text-orange-600" },
        ];
        const moduleCards = [
          { id:"cult-taxonomia" as MainTab, label:"Taxonomía",              icon:<Box size={22}/>,          bg:"bg-purple-50",  iconColor:"text-purple-600",  desc:"Registra el árbol evolutivo completo: Dominio → Reino → Filo → Clase → Orden → Familia → Género → Especie." },
          { id:"cult-especies" as MainTab,  label:"Catálogo de Especies",   icon:<FlaskConical size={22}/>, bg:"bg-emerald-50", iconColor:"text-emerald-600", desc:"Registra la especie con su nombre científico y código de trazabilidad. Vincula a su clasificación taxonómica." },
          { id:"cult-plantas" as MainTab,   label:"Plantas Madre",          icon:<Layers size={22}/>,       bg:"bg-teal-50",    iconColor:"text-teal-600",    desc:"Registra el espécimen élite del invernadero del que van a salir todos los explantes del cultivo." },
          { id:"cult-lotes" as MainTab,     label:"Lotes y Frascos",        icon:<Beaker size={22}/>,       bg:"bg-blue-50",    iconColor:"text-blue-600",    desc:"Crea el lote de siembra. El sistema genera automáticamente todos los frascos con sus códigos únicos." },
          { id:"cult-seguimiento" as MainTab,label:"Monitoreo por Frasco",  icon:<Activity size={22}/>,     bg:"bg-violet-50",  iconColor:"text-violet-600",  desc:"Revisión periódica: marca contaminaciones, oxidación, respuesta fisiológica. El sistema calcula la eficiencia." },
          { id:"cult-cuaderno" as MainTab,  label:"Cuaderno Digital",       icon:<FileText size={22}/>,     bg:"bg-orange-50",  iconColor:"text-orange-600",  desc:"Todas las observaciones de seguimiento en orden cronológico. El diario de laboratorio digital." },
        ];
        const toolsCards = [
          { id:"cult-mapa" as MainTab,     label:"Mapa de Anaqueles",  icon:<MapPin size={22}/>,    bg:"bg-rose-50",   iconColor:"text-rose-600",   desc:"Vista visual de los estantes del cuarto de crecimiento. Ver qué lote está en cada nivel.", sub:"Vista de ubicación física" },
          { id:"cult-cuaderno" as MainTab, label:"Cuaderno Digital",    icon:<FileText size={22}/>, bg:"bg-orange-50", iconColor:"text-orange-600", desc:"Todas las observaciones de seguimiento en orden cronológico. El diario de laboratorio digital.", sub:"" },
        ];
        return (
          <div className="space-y-5">
            {/* Stats panel */}
            <CultivosStatsPanel stats={stats} onEnter={onEnter}/>

            {/* PROCESOS card — fiel al diseño Figma */}
            <div className="bg-white border border-border rounded-xl shadow-sm p-5">
              <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-[1.2px] mb-5">Procesos</p>
              <div className="flex items-start gap-0 flex-wrap">
                {pasos.map((p, i) => (
                  <div key={p.id} className="flex items-start">
                    <button onClick={() => onEnter(p.id)} className="flex flex-col items-center gap-2 w-[120px] group">
                      <div className={`relative w-12 h-12 rounded-xl flex items-center justify-center ${p.bg} ${p.iconColor} group-hover:scale-105 transition-transform`}>
                        {p.icon}
                        <span className="absolute -top-2 -left-2 w-5 h-5 rounded-full bg-[#2d7d32] text-white text-[10px] font-bold flex items-center justify-center shadow-sm">{i + 1}</span>
                      </div>
                      <div className="text-center">
                        <p className="text-[12px] font-semibold text-foreground leading-tight group-hover:text-primary transition-colors">{p.label}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{p.sub}</p>
                      </div>
                    </button>
                    {i < pasos.length - 1 && (
                      <div className="flex items-center mt-5 px-0.5">
                        <ChevronRight size={16} className="text-muted-foreground/30"/>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Pasos del proceso — grid 3×2 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {moduleCards.map((c) => (
                <button key={c.id + c.label} onClick={() => onEnter(c.id)}
                  className="bg-white border border-border rounded-xl p-4 flex gap-3 items-start text-left shadow-sm hover:shadow-md hover:border-primary/20 transition-all group">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${c.bg} ${c.iconColor}`}>{c.icon}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-1">
                      <span className="text-[13px] font-semibold text-foreground group-hover:text-primary transition-colors leading-snug">{c.label}</span>
                      <ChevronRight size={13} className="text-muted-foreground/35 group-hover:text-primary shrink-0 mt-0.5 transition-colors"/>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">{c.desc}</p>
                  </div>
                </button>
              ))}
            </div>

            {/* HERRAMIENTAS DE CONSULTA */}
            <div className="space-y-3">
              <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-[1.2px]">Herramientas de consulta</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {toolsCards.map((c) => (
                  <button key={c.id + c.label} onClick={() => onEnter(c.id)}
                    className="bg-[rgba(249,250,251,0.7)] border border-border rounded-xl p-4 flex gap-3 items-start text-left hover:bg-white hover:shadow-sm hover:border-primary/20 transition-all group">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${c.bg} ${c.iconColor}`}>{c.icon}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-1">
                        <span className="text-[14px] font-semibold text-foreground group-hover:text-primary transition-colors leading-snug">{c.label}</span>
                        <ChevronRight size={13} className="text-muted-foreground/30 group-hover:text-primary shrink-0 mt-0.5 transition-colors"/>
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">{c.desc}</p>
                      {c.sub && <p className="text-[10px] text-muted-foreground mt-1.5">{c.sub}</p>}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
      })()}

      {/* ── OTRAS SECCIONES ── */}
      {section !== "cultivos" && (
        <>
          {section === "zona-trabajo" && <FlujoProceso pasos={zonaFlujo} onEnter={onEnter}/>}

          {mainCards.length > 0 && (
            <div>
              {section === "zona-trabajo" && <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">Módulos disponibles</p>}
              {section === "inventario" && <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">Gestión de materiales</p>}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {mainCards.map((card) => (
                  <button key={card.id} onClick={() => onEnter(card.id)}
                    className="bg-white border border-border rounded-xl p-5 flex gap-4 items-start text-left shadow-sm hover:shadow-md hover:border-primary/30 transition-all group">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 relative ${card.iconBg}`}>
                      {card.icon}
                      {card.step && (
                        <span className="absolute -top-2 -left-2 w-5 h-5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center shadow">{card.step}</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold text-foreground text-sm leading-tight group-hover:text-primary transition-colors">{card.title}</h3>
                        <ChevronRight size={14} className="text-muted-foreground/40 group-hover:text-primary shrink-0 mt-0.5 transition-colors"/>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{card.description}</p>
                      {card.tag && <span className={`inline-block mt-2 px-2 py-0.5 rounded-full text-[10px] font-medium ${card.tagColor ?? "bg-secondary text-muted-foreground"}`}>{card.tag}</span>}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {toolCards.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">Herramientas de consulta</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {toolCards.map((card) => (
                  <button key={card.id} onClick={() => onEnter(card.id)}
                    className="bg-secondary/50 border border-border rounded-xl p-5 flex gap-4 items-start text-left hover:bg-white hover:shadow-sm hover:border-primary/20 transition-all group">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${card.iconBg}`}>{card.icon}</div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-foreground text-sm group-hover:text-primary transition-colors">{card.title}</h3>
                      <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{card.description}</p>
                      {card.tag && <span className="inline-block mt-1.5 text-[10px] text-muted-foreground">{card.tag}</span>}
                    </div>
                    <ChevronRight size={14} className="text-muted-foreground/30 group-hover:text-primary shrink-0 mt-1 transition-colors"/>
                  </button>
                ))}
              </div>
            </div>
          )}

          {visibleCards.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <AlertTriangle size={28} className="text-amber-500"/>
              <p className="text-sm text-muted-foreground">No tienes acceso a módulos en esta sección.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function DashboardView({
  stats, role, onEnter,
}: {
  stats: { equipos: number; reservasHoy: number; insumosLow: number; requisPendientes: number; lotesActivos: number; eficienciaPromedio: number; alertasR10: number; contaminacionPendiente: number; totalUnidades: number; totalEspecies: number; totalPlantasMadre: number; saludablesCount: number; contaminadasCount: number };
  role: Role;
  onEnter: (tab: MainTab) => void;
}) {
  const ROLE_GUIDE: Record<Role, { title: string; steps: { label: string; tab: MainTab; icon: React.ReactNode }[] }> = {
    tecnico: {
      title: "Como Técnico puedes:",
      steps: [
        { label: "Registrar equipos y configurar horarios", tab:"equipos", icon:<Wrench size={14}/> },
        { label: "Validar contaminaciones reportadas", tab:"cult-seguimiento", icon:<Activity size={14}/> },
        { label: "Aprobar requisiciones de materiales", tab:"requisiciones", icon:<PackageSearch size={14}/> },
        { label: "Ver logbook e incidencias", tab:"reportes", icon:<BarChart3 size={14}/> },
      ],
    },
    tesista: {
      title: "Como Tesista puedes:",
      steps: [
        { label: "Reservar equipos (cabinas, autoclave)", tab:"reservas", icon:<Calendar size={14}/> },
        { label: "Crear lotes y registrar tus frascos", tab:"cult-lotes", icon:<Beaker size={14}/> },
        { label: "Monitorear tus frascos periódicamente", tab:"cult-seguimiento", icon:<Activity size={14}/> },
        { label: "Solicitar materiales e insumos", tab:"requisiciones", icon:<PackageSearch size={14}/> },
      ],
    },
    docente: {
      title: "Como Docente puedes:",
      steps: [
        { label: "Registrar plantas madre de tesis", tab:"cult-plantas", icon:<Layers size={14}/> },
        { label: "Crear lotes de investigación", tab:"cult-lotes", icon:<Beaker size={14}/> },
        { label: "Validar contaminaciones de estudiantes", tab:"cult-seguimiento", icon:<Activity size={14}/> },
        { label: "Reservar equipos para clases", tab:"reservas", icon:<Calendar size={14}/> },
      ],
    },
    estudiante: {
      title: "Como Estudiante puedes:",
      steps: [
        { label: "Ver el calendario de equipos", tab:"calendario", icon:<Calendar size={14}/> },
        { label: "Ver el catálogo de especies", tab:"cult-especies", icon:<FlaskConical size={14}/> },
        { label: "Ver el mapa de anaqueles", tab:"cult-mapa", icon:<MapPin size={14}/> },
        { label: "Consultar el cuaderno digital", tab:"cult-cuaderno", icon:<FileText size={14}/> },
      ],
    },
    coordinador: {
      title: "Como Coordinador puedes:",
      steps: [
        { label: "Ver estadísticas de cultivos", tab:"cult-seguimiento", icon:<Activity size={14}/> },
        { label: "Revisar logbook e incidencias", tab:"reportes", icon:<BarChart3 size={14}/> },
        { label: "Ver mapa de anaqueles", tab:"cult-mapa", icon:<MapPin size={14}/> },
        { label: "Revisar cuaderno digital", tab:"cult-cuaderno", icon:<FileText size={14}/> },
      ],
    },
  };

  const guide = ROLE_GUIDE[role];
  const infra = [
    { label:"Equipos activos", value:stats.equipos, icon:<Layers size={18}/>, color:"text-teal-600", bg:"bg-teal-50", tab:"equipos" as MainTab },
    { label:"Reservas hoy", value:stats.reservasHoy, icon:<Calendar size={18}/>, color:"text-violet-600", bg:"bg-violet-50", tab:"calendario" as MainTab },
    { label:"Stock crítico", value:stats.insumosLow, icon:<AlertTriangle size={18}/>, color:"text-amber-600", bg:"bg-amber-50", tab:"inventario" as MainTab },
    { label:"Req. pendientes", value:stats.requisPendientes, icon:<PackageSearch size={18}/>, color:"text-rose-600", bg:"bg-rose-50", tab:"requisiciones" as MainTab },
  ];
  const cultivoStats = [
    { label:"Lotes activos", value:stats.lotesActivos, icon:<FlaskConical size={18}/>, color:"text-emerald-600", bg:"bg-emerald-50", tab:"cult-lotes" as MainTab },
    { label:"Eficiencia promedio", value:`${stats.eficienciaPromedio}%`, icon:<Activity size={18}/>, color:"text-primary", bg:"bg-green-50", tab:"cult-seguimiento" as MainTab },
    { label:"Alertas R≥8/10", value:stats.alertasR10, icon:<AlertTriangle size={18}/>, color:"text-amber-600", bg:"bg-amber-50", tab:"cult-seguimiento" as MainTab, alert: stats.alertasR10 > 0 },
    { label:"Contam. pendientes", value:stats.contaminacionPendiente, icon:<AlertCircle size={18}/>, color:"text-red-600", bg:"bg-red-50", tab:"cult-seguimiento" as MainTab, alert: stats.contaminacionPendiente > 0 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground" style={{ fontFamily:"'Fraunces', serif" }}>Dashboard</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Laboratorio de Biotecnología Vegetal — UTN · {TODAY}</p>
      </div>

      {/* Guía rápida por rol */}
      <div className="bg-primary/5 border border-primary/20 rounded-xl p-5">
        <p className="text-sm font-semibold text-primary mb-3">{guide.title}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {guide.steps.map((s, i) => (
            <button key={i} onClick={() => onEnter(s.tab)}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-white border border-border text-left hover:border-primary/40 hover:shadow-sm transition-all group">
              <span className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">{s.icon}</span>
              <span className="text-xs font-medium text-foreground group-hover:text-primary transition-colors">{s.label}</span>
              <ChevronRight size={12} className="text-muted-foreground/40 ml-auto group-hover:text-primary transition-colors"/>
            </button>
          ))}
        </div>
      </div>

      {/* Métricas infraestructura */}
      <div>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2">Infraestructura y Reservas</p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {infra.map((s) => (
            <button key={s.label} onClick={() => onEnter(s.tab)} className="bg-white border border-border rounded-xl p-4 text-left hover:shadow-md transition-shadow">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-2 ${s.bg} ${s.color}`}>{s.icon}</div>
              <div className="text-xl font-bold text-foreground">{s.value}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Métricas cultivos */}
      <div>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2">Cultivos In Vitro</p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {cultivoStats.map((s) => (
            <button key={s.label} onClick={() => onEnter(s.tab)}
              className={`border rounded-xl p-4 text-left hover:shadow-md transition-shadow ${(s as {alert?:boolean}).alert ? "bg-red-50 border-red-200" : "bg-white border-border"}`}>
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-2 ${s.bg} ${s.color}`}>{s.icon}</div>
              <div className="text-xl font-bold text-foreground">{s.value}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Mini flujo de cultivos */}
      <div className="bg-white border border-border rounded-xl p-5">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">Flujo de trazabilidad in vitro</p>
        <div className="flex items-center gap-1 overflow-x-auto">
          {[
            { label:"Taxonomía", tab:"cult-taxonomia" as MainTab, color:"bg-purple-100 text-purple-700" },
            { label:"Especie", tab:"cult-especies" as MainTab, color:"bg-emerald-100 text-emerald-700" },
            { label:"Planta Madre", tab:"cult-plantas" as MainTab, color:"bg-teal-100 text-teal-700" },
            { label:"Lote + Frascos", tab:"cult-lotes" as MainTab, color:"bg-blue-100 text-blue-700" },
            { label:"Monitoreo", tab:"cult-seguimiento" as MainTab, color:"bg-violet-100 text-violet-700" },
            { label:"Cuaderno", tab:"cult-cuaderno" as MainTab, color:"bg-orange-100 text-orange-700" },
          ].map((step, i) => (
            <div key={step.tab} className="flex items-center gap-1 shrink-0">
              <button onClick={() => onEnter(step.tab)} className={`px-3 py-1.5 rounded-lg text-xs font-medium hover:opacity-80 transition-opacity ${step.color}`}>
                {i + 1}. {step.label}
              </button>
              {i < 4 && <ChevronRight size={12} className="text-muted-foreground/40"/>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// APP ROOT
// ═══════════════════════════════════════════════════════════════════

export default function App() {
  const [role, setRole] = useState<Role>("tecnico");
  const [sidebarSection, setSidebarSection] = useState<SidebarSection>("dashboard");
  const [activeTab, setActiveTab] = useState<MainTab | null>(null);

  const [sysUsers, setSysUsers] = useState<SysUser[]>(SEED_USERS);
  const [equipmentPermisos, setEquipmentPermisos] = useState<EquipmentPermisos>(SEED_EQUIPMENT_PERMISOS);
  const [auditLog, setAuditLog] = useState<AuditLog[]>([]);
  const [equipos, setEquipos] = useState<Equipment[]>(SEED_EQUIPOS);
  const [bloques, setBloques] = useState<AvailabilityBlock[]>(SEED_BLOQUES);
  const [reservas, setReservas] = useState<Reservation[]>(SEED_RESERVAS);
  const [insumos, setInsumos] = useState<Insumo[]>(SEED_INSUMOS);
  const [kardex, setKardex] = useState<KardexEntry[]>(SEED_KARDEX);
  const [materiales, setMateriales] = useState<MaterialPropio[]>(SEED_MATERIALES);
  const [anaqueles, setAnaqueles] = useState<Anaquel[]>(SEED_ANAQUELES);
  const [niveles, setNiveles] = useState<Nivel[]>(SEED_NIVELES);
  const [secciones, setSecciones] = useState<Seccion[]>(SEED_SECCIONES);
  const [proyectos, setProyectos] = useState<Proyecto[]>(SEED_PROYECTOS);
  const [requisiciones, setRequisiciones] = useState<Requisicion[]>(SEED_REQUISICIONES);
  const [taxones, setTaxones] = useState<Taxon[]>(SEED_TAXONES);
  const [especies, setEspecies] = useState<Especie[]>(SEED_ESPECIES);
  const [plantasMadre, setPlantasMadre] = useState<PlantaMadre[]>(SEED_PLANTAS_MADRE);
  const [mediosCultivo, setMediosCultivo] = useState<MedioCultivo[]>(SEED_MEDIOS_CULTIVO);
  const [lotes, setLotes] = useState<LoteSiembra[]>(SEED_LOTES);
  const [unidades, setUnidades] = useState<UnidadFrasco[]>(SEED_UNIDADES);
  const [fichas, setFichas] = useState<FichaSeguimiento[]>(SEED_FICHAS);
  const [notifications, setNotifications] = useState<Notification[]>([
    { id:1, userId:"USR-01", mensaje:"Dr. Luis Vega realizó una solicitud urgente de Agar LB.", leida:false, timestamp:"2026-07-14 11:30" },
    { id:2, userId:"USR-01", mensaje:"Material propio de Dr. Luis Vega (Hormona BAP) pendiente de aprobación.", leida:false, timestamp:"2026-07-14 12:00" },
  ]);
  const [toast, setToast] = useState<{ msg: string; type: "ok"|"err"|"warn" } | null>(null);

  const currentUser = sysUsers.find((u) => u.role === role) ?? sysUsers[0];
  const myNotifs = notifications.filter((n) => n.userId === currentUser.id && !n.leida);

  const showToast = (msg: string, type: "ok"|"err"|"warn" = "ok") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };
  const pushNotif = (userId: string, mensaje: string) => {
    setNotifications((p) => [...p, { id: Date.now(), userId, mensaje, leida: false, timestamp: new Date().toLocaleString("es-VE") }]);
  };
  const markNotifsRead = () => {
    setNotifications((p) => p.map((n) => n.userId === currentUser.id ? { ...n, leida: true } : n));
  };

  // Auto-generate cultivos alerts once on mount
  useEffect(() => {
    const autoNotifs: Notification[] = [];
    const now = Date.now();
    unidades.filter(u => u.activo && u.numeroResiembra >= 8).forEach((u, i) => {
      const lote = lotes.find(l => l.id === u.loteId);
      autoNotifs.push({ id: now + i, userId: "USR-01", mensaje: `⚠ Frasco ${u.codigoUnidad.match(/U(\d+)/)?.[0] ?? u.id} del lote ${lote?.codigo ?? u.loteId} está en R${u.numeroResiembra}/10. Riesgo de variación somaclonal.`, leida: false, timestamp: TODAY });
    });
    unidades.filter(u => u.activo && u.pendienteValidacion).forEach((u, i) => {
      const lote = lotes.find(l => l.id === u.loteId);
      autoNotifs.push({ id: now + 1000 + i * 2, userId: "USR-01", mensaje: `🔴 Contaminación reportada en ${u.codigoUnidad.match(/U(\d+)/)?.[0] ?? u.id} (Lote ${lote?.codigo ?? u.loteId}). Pendiente de validación.`, leida: false, timestamp: TODAY });
      autoNotifs.push({ id: now + 1000 + i * 2 + 1, userId: "USR-03", mensaje: `🔴 Contaminación en lote ${lote?.codigo ?? u.loteId} requiere tu validación como docente.`, leida: false, timestamp: TODAY });
    });
    if (autoNotifs.length > 0) setNotifications(p => [...p, ...autoNotifs]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const navigateTo = (section: SidebarSection) => {
    setSidebarSection(section);
    setActiveTab(null);
  };
  const enterTab = (tab: MainTab) => {
    setActiveTab(tab);
  };
  const backToLanding = () => setActiveTab(null);

  const activeLotes = lotes.filter(l => l.activo);
  const activeUnidades = unidades.filter(u => u.activo);
  const eficienciaPromedio = activeLotes.length === 0 ? 0 : Math.round(
    activeLotes.reduce((sum, l) => {
      const us = activeUnidades.filter(u => u.loteId === l.id);
      if (us.length === 0) return sum;
      return sum + (us.filter(u => u.estado === "Saludable" || u.estado === "Aclimatando").length / us.length) * 100;
    }, 0) / activeLotes.length
  );
  const saludablesCount = activeUnidades.filter(u => u.estado === "Saludable" || u.estado === "Aclimatando").length;
  const contaminadasCount = activeUnidades.filter(u => u.estado === "Contaminado").length;
  const stats = {
    equipos: equipos.filter((e) => e.activo).length,
    reservasHoy: reservas.filter((r) => r.estado === "Activa" && r.fecha === TODAY).length,
    insumosLow: insumos.filter((i) => i.stock <= i.puntoReorden).length,
    requisPendientes: requisiciones.filter((r) => r.estado === "Pendiente").length,
    lotesActivos: activeLotes.length,
    eficienciaPromedio,
    alertasR10: activeUnidades.filter(u => u.numeroResiembra >= 8).length,
    contaminacionPendiente: activeUnidades.filter(u => u.pendienteValidacion).length,
    totalUnidades: activeUnidades.length,
    totalEspecies: especies.filter(e => e.activo).length,
    totalPlantasMadre: plantasMadre.filter(p => p.activo).length,
    saludablesCount,
    contaminadasCount,
  };

  const toastColors: Record<string, string> = {
    ok:"bg-green-50 border border-green-200 text-green-800",
    err:"bg-red-50 border border-red-200 text-red-800",
    warn:"bg-amber-50 border border-amber-200 text-amber-800",
  };
  const toastIcon = { ok:<CheckCircle size={14}/>, err:<AlertTriangle size={14}/>, warn:<AlertCircle size={14}/> };

  const shared: SharedProps = { role, currentUser, equipos, setEquipos, bloques, setBloques, reservas, setReservas, sysUsers, setSysUsers, equipmentPermisos, setEquipmentPermisos, insumos, setInsumos, kardex, setKardex, materiales, setMateriales, anaqueles, setAnaqueles, niveles, setNiveles, secciones, setSecciones, proyectos, setProyectos, requisiciones, setRequisiciones, auditLog, setAuditLog, notifications, setNotifications, showToast, pushNotif, taxones, setTaxones, especies, setEspecies, plantasMadre, setPlantasMadre, mediosCultivo, setMediosCultivo, lotes, setLotes, unidades, setUnidades, fichas, setFichas };

  // Sidebar nav items with role visibility
  type NavItem = { id: SidebarSection; label: string; sub: string; icon: React.ReactNode; roles?: Role[] };
  const navGroups: { label: string; items: NavItem[] }[] = [
    {
      label: "",
      items: [
        { id:"dashboard", label:"Dashboard", sub:"Resumen y acceso rápido", icon:<LayoutDashboard size={15}/> },
      ],
    },
    {
      label: "GESTIÓN DE LABORATORIO",
      items: [
        { id:"zona-trabajo", label:"Zona de Trabajo",      sub:"Equipos y reservas",       icon:<Layers size={15}/> },
        { id:"cultivos",     label:"Cultivos In Vitro",    sub:"Trazabilidad completa",    icon:<FlaskConical size={15}/> },
        { id:"inventario",   label:"Inventario",           sub:"Insumos y solicitudes",    icon:<Archive size={15}/> },
      ],
    },
    {
      label: "ADMINISTRACIÓN",
      items: [
        { id:"bio-config",      label:"Reportes",         sub:"Logbook e incidencias",    icon:<BarChart3 size={15}/>, roles:["tecnico","coordinador"] },
        { id:"talento-humano",  label:"Talento Humano",   sub:"Permisos por equipo",      icon:<Users size={15}/>, roles:["tecnico"] },
      ],
    },
  ];

  // Tab-to-section mapping (for breadcrumb sidebar highlight)
  const tabToSection: Record<MainTab, SidebarSection> = {
    equipos:"zona-trabajo", disponibilidad:"zona-trabajo", reservas:"zona-trabajo", calendario:"zona-trabajo", "mis-reservas":"zona-trabajo",
    usuarios:"talento-humano", inventario:"inventario", espacios:"inventario",
    requisiciones:"inventario", reportes:"bio-config",
    "cult-taxonomia":"cultivos",
    "cult-especies":"cultivos", "cult-plantas":"cultivos", "cult-lotes":"cultivos", "cult-seguimiento":"cultivos",
    "cult-mapa":"cultivos", "cult-cuaderno":"cultivos",
  };

  const activeSidebarSection = activeTab ? tabToSection[activeTab] : sidebarSection;

  // Tab label for breadcrumb
  const tabLabels: Record<MainTab, string> = {
    equipos:"Catálogo de Equipos", disponibilidad:"Disponibilidad", reservas:"Nueva Reserva",
    calendario:"Calendario", "mis-reservas":"Mis Reservas", usuarios:"Permisos",
    inventario:"Insumos y Stock", espacios:"Espacios Físicos", reportes:"Reportes", requisiciones:"Solicitudes",
    "cult-taxonomia":"Taxonomía", "cult-especies":"Catálogo de Especies", "cult-plantas":"Plantas Madre",
    "cult-lotes":"Lotes y Frascos", "cult-seguimiento":"Control y Seguimiento",
    "cult-mapa":"Mapa de Anaqueles", "cult-cuaderno":"Cuaderno Digital",
  };

  return (
    <div className="min-h-screen bg-background flex flex-col" style={{ fontFamily:"'Inter', sans-serif" }}>
      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg text-xs font-medium shadow-lg max-w-sm ${toastColors[toast.type]}`}>
          {toastIcon[toast.type]}{toast.msg}
        </div>
      )}

      {/* Top bar — dark */}
      <header className="h-12 bg-[#111827] flex items-center justify-between px-4 shrink-0 z-30">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
            <FlaskConical size={14} className="text-white"/>
          </div>
          <span className="font-semibold text-sm text-white">LabReserva</span>
          <span className="text-xs text-white/40 hidden sm:block">Sistema de Gestión</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={markNotifsRead} className="relative p-1.5 rounded-md hover:bg-white/10 text-white/70 hover:text-white transition-colors">
            <Bell size={15}/>
            {myNotifs.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-red-500 text-[9px] text-white flex items-center justify-center font-bold">{myNotifs.length}</span>
            )}
          </button>
          <div className="flex items-center gap-1.5">
            <User size={13} className="text-white/60"/>
            <select
              value={role}
              onChange={(e) => { setRole(e.target.value as Role); setSidebarSection("dashboard"); setActiveTab(null); }}
              className="text-xs bg-white/10 border border-white/20 rounded-md px-2 py-1.5 text-white outline-none focus:ring-1 focus:ring-white/30 cursor-pointer"
            >
              {(Object.keys(ROLE_LABELS) as Role[]).map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
            </select>
            <span className="text-xs text-white/50 hidden md:block">· {currentUser.nombre}</span>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Left sidebar — white */}
        <aside className="w-52 bg-white border-r border-border shrink-0 flex flex-col overflow-y-auto">
          <nav className="flex-1 p-3 space-y-5">
            {navGroups.map((group) => {
              const visibleItems = group.items.filter((item) => !item.roles || item.roles.includes(role));
              if (visibleItems.length === 0) return null;
              return (
                <div key={group.label}>
                  {group.label && (
                    <p className="text-[10px] font-semibold text-muted-foreground tracking-widest uppercase px-2 mb-1.5">{group.label}</p>
                  )}
                  <div className="space-y-0.5">
                    {visibleItems.map((item) => {
                      const isActive = activeSidebarSection === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => navigateTo(item.id)}
                          className={`w-full flex items-start gap-2.5 px-3 py-2.5 rounded-lg text-left transition-all ${
                            isActive
                              ? "bg-primary text-white"
                              : "text-[#374151] hover:bg-[#f3f4f6] hover:text-foreground"
                          }`}
                        >
                          <span className="mt-0.5 shrink-0">{item.icon}</span>
                          <span className="flex-1 min-w-0">
                            <span className="block text-sm font-medium leading-tight">{item.label}</span>
                            <span className={`block text-[10px] leading-tight mt-0.5 ${isActive ? "text-white/70" : "text-muted-foreground"}`}>{item.sub}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </nav>
          <div className="px-4 py-3 border-t border-border">
            <p className="text-[10px] text-muted-foreground text-center">© 2026 · LabReserva</p>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto bg-background">
          {/* Breadcrumb bar */}
          {activeTab && (
            <div className="bg-white border-b border-border px-6 py-2.5 flex items-center gap-1.5 text-xs text-muted-foreground">
              <button onClick={() => navigateTo(tabToSection[activeTab])} className="hover:text-foreground transition-colors capitalize">
                {({ "zona-trabajo":"Zona de Trabajo", "cultivos":"Gestión de Cultivos", "inventario":"Inventario", "talento-humano":"Talento Humano", "bio-config":"Config. Biológica", "dashboard":"Dashboard" } as Record<string,string>)[tabToSection[activeTab]] ?? tabToSection[activeTab]}
              </button>
              <ChevronRight size={12}/>
              <span className="text-foreground font-medium">{tabLabels[activeTab]}</span>
            </div>
          )}

          <div className="p-6 max-w-6xl mx-auto">
            {activeTab === null ? (
              <ModuleLanding section={sidebarSection} role={role} onEnter={enterTab} stats={stats}/>
            ) : (
              <>
                {activeTab === "equipos" && <EquiposTab {...shared} onBack={backToLanding}/>}
                {activeTab === "disponibilidad" && <DisponibilidadTab {...shared} onBack={backToLanding}/>}
                {activeTab === "reservas" && <ReservaTab {...shared} onBack={backToLanding}/>}
                {activeTab === "calendario" && <CalendarioTab equipos={equipos} reservas={reservas} bloques={bloques} onBack={backToLanding}/>}
                {activeTab === "mis-reservas" && <MisReservasTab {...shared} onBack={backToLanding}/>}
                {activeTab === "usuarios" && <UsuariosTab {...shared} onBack={backToLanding}/>}
                {activeTab === "inventario" && <InventarioTab {...shared} onBack={backToLanding}/>}
                {activeTab === "espacios" && <EspaciosTab {...shared} onBack={backToLanding}/>}
                {activeTab === "reportes" && <ReportesTab {...shared} onBack={backToLanding}/>}
                {activeTab === "requisiciones" && <RequisicionesTab {...shared} onBack={backToLanding}/>}
                {activeTab === "cult-taxonomia" && <CultTaxonomiaTab {...shared} onBack={backToLanding}/>}
                {activeTab === "cult-especies" && <CultEspeciesTab {...shared} onBack={backToLanding}/>}
                {activeTab === "cult-plantas" && <CultPlantasMadreTab {...shared} onBack={backToLanding}/>}
                {activeTab === "cult-lotes" && <CultLotesTab {...shared} onBack={backToLanding}/>}
                {activeTab === "cult-seguimiento" && <CultSeguimientoTab {...shared} onBack={backToLanding}/>}
                {activeTab === "cult-mapa" && <CultMapaTab {...shared} onBack={backToLanding}/>}
                {activeTab === "cult-cuaderno" && <CultCuadernoTab {...shared} onBack={backToLanding}/>}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// HU-001…004  EQUIPOS
// ═══════════════════════════════════════════════════════════════════

function EquiposTab({ role, currentUser, equipos, setEquipos, showToast, onBack }: SharedProps & { onBack?: () => void }) {
  const isTec = role==="tecnico";
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number|null>(null);
  const [form, setForm] = useState({ nombre:"", unidades:1, descripcion:"" });
  const [confirmId, setConfirmId] = useState<number|null>(null);

  const reset = () => { setForm({nombre:"",unidades:1,descripcion:""}); setEditId(null); };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nombre.trim()||!form.descripcion.trim()) { showToast("Todos los campos son obligatorios.","err"); return; }
    if (editId!==null) {
      setEquipos((p)=>p.map((eq)=>eq.id===editId?{...eq,nombre:form.nombre,descripcion:form.descripcion,ultimaModificacion:TODAY}:eq));
      showToast("Equipo actualizado.");
    } else {
      const existingNums = equipos.filter((e)=>e.nombre===form.nombre).map((e)=>e.numero);
      const startNum = existingNums.length>0 ? Math.max(...existingNums)+1 : 1;
      const newItems: Equipment[] = Array.from({length:form.unidades},(_,i)=>({
        id: Date.now()+i, nombre:form.nombre, numero:startNum+i,
        descripcion:form.descripcion, estado:"Disponible" as EstadoEquipo,
        activo:true, registradoPor:currentUser.nombre, fechaRegistro:TODAY,
      }));
      setEquipos((p)=>[...p,...newItems]);
      showToast(`${form.unidades} unidad(es) de "${form.nombre}" registradas.`);
    }
    reset(); setShowForm(false);
  };

  const toggleEstado = (eq: Equipment) => {
    const next: EstadoEquipo = eq.estado==="Disponible" ? "En Mantenimiento" : "Disponible";
    setEquipos((p)=>p.map((e)=>e.id===eq.id?{...e,estado:next,ultimaModificacion:TODAY}:e));
    showToast(`${eq.nombre} #${eq.numero} → ${next}.`);
  };

  // Group active + inactive for display
  const allEquipos = equipos;
  const grouped = allEquipos.reduce<Record<string, Equipment[]>>((acc, eq) => {
    acc[eq.nombre] = acc[eq.nombre] ?? [];
    acc[eq.nombre].push(eq);
    return acc;
  }, {});

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <PageHeader title="Catálogo de Equipos" sub={`HU-001/002/003/004 — ${isTec?"Gestión completa":"Solo lectura"}`} onBack={onBack}/>
        {isTec && <button onClick={()=>{reset();setShowForm(true);}} className={btnPrimary}><span className="flex items-center gap-1.5"><Plus size={13}/>Registrar Equipo</span></button>}
      </div>

      {showForm && isTec && (
        <Modal onClose={()=>{setShowForm(false);reset();}}>
          <div className="p-6">
            <h3 className="font-semibold text-sm mb-5">{editId?"Editar Equipo — HU-003":"Registrar Equipo — HU-001"}</h3>
            <form onSubmit={submit} className="space-y-4">
              <Field label="Nombre del equipo *">
                <input value={form.nombre} onChange={(e)=>setForm({...form,nombre:e.target.value})} className={inputCls} placeholder="Ej. Cabina de Flujo Laminar"/>
              </Field>
              {!editId && (
                <Field label="Número de unidades *">
                  <input type="number" min={1} max={20} value={form.unidades} onChange={(e)=>setForm({...form,unidades:+e.target.value})} className={inputCls}/>
                  <p className="text-xs text-muted-foreground mt-1">Se crearán {form.unidades} registro(s) independiente(s), uno por unidad física.</p>
                </Field>
              )}
              <Field label="Descripción *">
                <textarea rows={3} value={form.descripcion} onChange={(e)=>setForm({...form,descripcion:e.target.value})} className={inputCls+" resize-none"} placeholder="Especificaciones técnicas, modelo, capacidad, ubicación en laboratorio… Ej: Centrífuga refrigerada 15.000 RPM. Ubicación: Sala de Análisis — Mesón Central."/>
              </Field>
              <div className="flex gap-2 pt-1">
                <button type="button" onClick={()=>{setShowForm(false);reset();}} className={btnGhost+" flex-1"}>Cancelar</button>
                <button type="submit" className={btnPrimary+" flex-1"}>{editId?"Guardar":"Registrar"}</button>
              </div>
              <p className="text-xs text-muted-foreground">Registrado por: <span className="text-foreground">{currentUser.nombre}</span></p>
            </form>
          </div>
        </Modal>
      )}

      {confirmId!==null && (
        <Modal onClose={()=>setConfirmId(null)}>
          <div className="p-6">
            <div className="flex gap-3 mb-4">
              <AlertTriangle size={18} className="text-red-500 shrink-0 mt-0.5"/>
              <div>
                <p className="text-sm font-semibold mb-1">Desactivar unidad permanentemente — HU-004</p>
                <p className="text-xs text-muted-foreground">Soft-delete: el historial de reservas se conserva. La unidad no aparecerá para nuevas reservas.</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={()=>setConfirmId(null)} className={btnGhost+" flex-1"}>Cancelar</button>
              <button onClick={()=>{setEquipos((p)=>p.map((e)=>e.id===confirmId?{...e,activo:false,ultimaModificacion:TODAY}:e));setConfirmId(null);showToast("Unidad desactivada permanentemente.");}} className="flex-1 px-4 py-2.5 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition-all">Desactivar</button>
            </div>
          </div>
        </Modal>
      )}

      <div className="space-y-4">
        {Object.entries(grouped).map(([nombre, units]) => (
          <div key={nombre} className="bg-white border border-border rounded-xl overflow-hidden shadow-sm">
            <div className="px-4 py-3 bg-secondary border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers size={14} className="text-muted-foreground"/>
                <span className="font-semibold text-sm">{nombre}</span>
                <span className="text-xs text-muted-foreground">·  {units.filter(u=>u.activo).length} unidad(es) activa(s) de {units.length}</span>
              </div>
              {isTec && (
                <button onClick={()=>{reset();setForm({nombre,unidades:1,descripcion:units[0]?.descripcion??""});setShowForm(true);}} className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 font-medium transition-colors">
                  <Plus size={11}/>Agregar unidad
                </button>
              )}
            </div>
            {/* Info panel — visible to all roles */}
            <div className="px-4 py-3 bg-white border-b border-border flex gap-2 text-xs">
              <span className="font-semibold text-muted-foreground uppercase tracking-wider shrink-0 mt-0.5">Descripción</span>
              <span className="text-foreground">{units[0]?.descripcion ?? "—"}</span>
            </div>

            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/40">
                  {["Unidad","Estado","Registrado por","Última actualización", isTec&&"Acciones"].filter(Boolean).map((h)=>(
                    <th key={String(h)} className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {units.sort((a,b)=>a.numero-b.numero).map((eq)=>(
                  <tr key={eq.id} className={`border-b border-border last:border-0 hover:bg-secondary/40 transition-colors ${!eq.activo?"opacity-40 bg-gray-50":""}`}>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-sm">#{eq.numero}</span>
                      {!eq.activo && <Badge color="bg-gray-100 text-gray-500 ml-2">Desactivada</Badge>}
                    </td>
                    <td className="px-4 py-3"><EstadoBadge estado={eq.activo?eq.estado:"Inactivo"}/></td>
                    <td className="px-4 py-3 text-muted-foreground text-sm">{eq.registradoPor}</td>
                    <td className="px-4 py-3 text-muted-foreground text-sm">{eq.ultimaModificacion??eq.fechaRegistro}</td>
                    {isTec && (
                      <td className="px-4 py-3">
                        <div className="flex gap-1.5 items-center">
                          <IconBtn title="Editar nombre/descripción" onClick={()=>{setForm({nombre:eq.nombre,unidades:1,descripcion:eq.descripcion});setEditId(eq.id);setShowForm(true);}}>
                            <Pencil size={13}/>
                          </IconBtn>
                          {eq.activo && (
                            <IconBtn
                              title={eq.estado==="Disponible"?"Poner en Mantenimiento":"Marcar como Disponible"}
                              onClick={()=>toggleEstado(eq)}
                            >
                              {eq.estado==="Disponible" ? <Wrench size={13}/> : <CheckCircle size={13} className="text-green-600"/>}
                            </IconBtn>
                          )}
                          {eq.activo && (
                            <IconBtn title="Desactivar permanentemente" red onClick={()=>setConfirmId(eq.id)}>
                              <PowerOff size={13}/>
                            </IconBtn>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// HU-011 / HU-012  DISPONIBILIDAD
// ═══════════════════════════════════════════════════════════════════

function DisponibilidadTab({ equipos, bloques, setBloques, showToast, onBack }: SharedProps & { onBack?: () => void }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ equipoId:"", dia:"Lunes", horaInicio:"08:00", horaFin:"12:00", tipoReserva:"Individual" as TipoReserva, limiteIntegrantes:2 });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.equipoId) { showToast("Selecciona un equipo.","err"); return; }
    if (form.horaInicio>=form.horaFin) { showToast("Hora fin debe ser mayor a hora inicio.","err"); return; }
    const conflicto = bloques.filter((b)=>b.equipoId===+form.equipoId&&b.dia===form.dia).some((b)=>form.horaInicio<b.horaFin&&form.horaFin>b.horaInicio);
    if (conflicto) { showToast("Conflicto de horario para este equipo.","err"); return; }
    setBloques((p)=>[...p,{id:Date.now(),equipoId:+form.equipoId,dia:form.dia,horaInicio:form.horaInicio,horaFin:form.horaFin,tipoReserva:form.tipoReserva,limiteIntegrantes:form.tipoReserva==="Grupal"?form.limiteIntegrantes:null}]);
    showToast("Bloque creado."); setShowForm(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <PageHeader title="Bloques de Disponibilidad" sub="HU-011 / HU-012" onBack={onBack}/>
        <button onClick={()=>setShowForm(true)} className={btnPrimary}><span className="flex items-center gap-1.5"><Plus size={13}/>Nuevo Bloque</span></button>
      </div>
      {showForm && (
        <Modal onClose={()=>setShowForm(false)}>
          <div className="p-6">
            <h3 className="font-semibold text-sm mb-5">Crear Bloque de Disponibilidad</h3>
            <form onSubmit={submit} className="space-y-4">
              <Field label="Equipo *"><select value={form.equipoId} onChange={(e)=>setForm({...form,equipoId:e.target.value})} className={inputCls} required><option value="">— Seleccionar —</option>{equipos.filter((e)=>e.activo).map((e)=><option key={e.id} value={e.id}>{e.nombre}</option>)}</select></Field>
              <Field label="Día *"><select value={form.dia} onChange={(e)=>setForm({...form,dia:e.target.value})} className={inputCls}>{DAYS_OF_WEEK.map((d)=><option key={d}>{d}</option>)}</select></Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Hora inicio *"><select value={form.horaInicio} onChange={(e)=>setForm({...form,horaInicio:e.target.value})} className={inputCls}>{HOURS.map((h)=><option key={h}>{h}</option>)}</select></Field>
                <Field label="Hora fin *"><select value={form.horaFin} onChange={(e)=>setForm({...form,horaFin:e.target.value})} className={inputCls}>{HOURS.map((h)=><option key={h}>{h}</option>)}</select></Field>
              </div>
              <Field label="Modalidad *"><select value={form.tipoReserva} onChange={(e)=>setForm({...form,tipoReserva:e.target.value as TipoReserva})} className={inputCls}><option>Individual</option><option>Grupal</option></select></Field>
              {form.tipoReserva==="Grupal" && <Field label="Límite integrantes * (2–10)"><input type="number" min={2} max={10} value={form.limiteIntegrantes} onChange={(e)=>setForm({...form,limiteIntegrantes:+e.target.value})} className={inputCls} required/></Field>}
              <div className="flex gap-2 pt-1"><button type="button" onClick={()=>setShowForm(false)} className={btnGhost+" flex-1"}>Cancelar</button><button type="submit" className={btnPrimary+" flex-1"}>Guardar</button></div>
            </form>
          </div>
        </Modal>
      )}
      <div className="rounded-xl border border-border overflow-hidden bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead><tr className="bg-secondary border-b border-border">{["Equipo","Día","Horario","Modalidad","Límite"].map((h)=><th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>)}</tr></thead>
          <tbody>
            {bloques.map((b)=>{
              const eq=equipos.find((e)=>e.id===b.equipoId);
              return (
                <tr key={b.id} className="border-b border-border last:border-0 hover:bg-secondary/50 transition-colors">
                  <td className="px-4 py-3 font-medium text-sm">{eq?.nombre??"-"}</td>
                  <td className="px-4 py-3 text-muted-foreground text-sm">{b.dia}</td>
                  <td className="px-4 py-3 text-muted-foreground text-sm">{b.horaInicio}–{b.horaFin}</td>
                  <td className="px-4 py-3"><Badge color={b.tipoReserva==="Individual"?"bg-blue-100 text-blue-700":"bg-violet-100 text-violet-700"}>{b.tipoReserva}</Badge></td>
                  <td className="px-4 py-3 text-muted-foreground text-sm">{b.limiteIntegrantes??"-"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// HU-005 / HU-006 / HU-013  NUEVA RESERVA
// ═══════════════════════════════════════════════════════════════════

function ReservaTab({ role, currentUser, equipos, bloques, reservas, setReservas, equipmentPermisos, showToast, onBack }: SharedProps & { onBack?: () => void }) {
  const canReserve = role==="tesista"||role==="docente";
  const [form, setForm] = useState({ equipoId:"", bloqueId:"", fecha:TODAY, horaInicio:"09:00", horaFin:"11:00", motivo:"", integrantes:[""] });

  if (!canReserve) return <Restricted msg="Solo Tesistas y Docentes pueden crear reservas (HU-005)."/>;

  const selectedBloque = bloques.find((b)=>b.id===+form.bloqueId);
  const isGrupal = selectedBloque?.tipoReserva==="Grupal";
  const limite = selectedBloque?.limiteIntegrantes??0;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.motivo.trim()) { showToast("El motivo es obligatorio.","err"); return; }
    if (form.horaInicio>=form.horaFin) { showToast("Hora fin debe ser mayor a la de inicio.","err"); return; }
    if (isGrupal) {
      const filled = form.integrantes.filter((i)=>i.trim());
      if (filled.length!==limite-1) { showToast(`Debes ingresar exactamente ${limite-1} integrante(s) adicional(es).`,"err"); return; }
    }
    const conflicto = reservas.filter((r)=>r.estado==="Activa"&&r.equipoId===+form.equipoId&&r.fecha===form.fecha).some((r)=>form.horaInicio<r.horaFin&&form.horaFin>r.horaInicio);
    if (conflicto) { showToast("Horario no disponible — conflicto de horario.","err"); return; }
    setReservas((p)=>[...p,{id:Date.now(),equipoId:+form.equipoId,bloqueId:+form.bloqueId||null,fecha:form.fecha,horaInicio:form.horaInicio,horaFin:form.horaFin,motivo:form.motivo,responsable:currentUser.nombre,responsableId:currentUser.id,integrantes:isGrupal?form.integrantes.filter((i)=>i.trim()):[],estado:"Activa"}]);
    showToast("Reserva creada.");
    setForm({equipoId:"",bloqueId:"",fecha:TODAY,horaInicio:"09:00",horaFin:"11:00",motivo:"",integrantes:[""]});
  };

  const dispEquipos = equipos.filter((e)=>e.activo&&e.estado==="Disponible"&&(equipmentPermisos[e.id]??[]).includes(role));
  const bloquesEquipo = bloques.filter((b)=>b.equipoId===+form.equipoId);

  return (
    <div className="max-w-lg space-y-5">
      <PageHeader title="Nueva Reserva" sub={`HU-005/006/013 — Responsable: ${currentUser.nombre}`} onBack={onBack}/>
      <form onSubmit={submit} className="bg-white border border-border rounded-xl p-6 space-y-4 shadow-sm">
        <Field label="Equipo *"><select value={form.equipoId} onChange={(e)=>setForm({...form,equipoId:e.target.value,bloqueId:""})} required className={inputCls}><option value="">— Seleccionar —</option>{dispEquipos.map((eq)=><option key={eq.id} value={eq.id}>{eq.nombre}</option>)}</select></Field>
        {bloquesEquipo.length>0 && <Field label="Bloque de disponibilidad"><select value={form.bloqueId} onChange={(e)=>setForm({...form,bloqueId:e.target.value})} className={inputCls}><option value="">— Opcional —</option>{bloquesEquipo.map((b)=><option key={b.id} value={b.id}>{b.dia} {b.horaInicio}–{b.horaFin} ({b.tipoReserva})</option>)}</select></Field>}
        {selectedBloque && <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-green-50 border border-green-200 text-xs text-green-700"><Shield size={11}/>Modalidad: <strong>{selectedBloque.tipoReserva}</strong>{isGrupal&&` · Límite: ${limite}p`}</div>}
        <Field label="Fecha *"><input type="date" value={form.fecha} min={TODAY} onChange={(e)=>setForm({...form,fecha:e.target.value})} required className={inputCls}/></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Hora inicio *"><select value={form.horaInicio} onChange={(e)=>setForm({...form,horaInicio:e.target.value})} className={inputCls}>{HOURS.map((h)=><option key={h}>{h}</option>)}</select></Field>
          <Field label="Hora fin *"><select value={form.horaFin} onChange={(e)=>setForm({...form,horaFin:e.target.value})} className={inputCls}>{HOURS.map((h)=><option key={h}>{h}</option>)}</select></Field>
        </div>
        <Field label="Motivo *"><textarea rows={2} value={form.motivo} onChange={(e)=>setForm({...form,motivo:e.target.value})} required className={inputCls+" resize-none"} placeholder="Describe el uso del equipo…"/></Field>
        {isGrupal && (
          <div className="space-y-2">
            <label className="block text-xs font-medium text-muted-foreground uppercase tracking-widest">Integrantes ({limite-1} requeridos) *</label>
            {Array.from({length:limite-1}).map((_,i)=><input key={i} value={form.integrantes[i]??""} onChange={(e)=>{const arr=[...form.integrantes];arr[i]=e.target.value;setForm({...form,integrantes:arr});}} className={inputCls} placeholder={`ID/Correo integrante ${i+2}`}/>)}
          </div>
        )}
        {dispEquipos.length===0 && (
          <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            <Shield size={12} className="shrink-0 mt-0.5"/>
            Acción bloqueada: No tienes permiso activo para reservar ningún equipo. Contacta al Técnico. (HU-013)
          </div>
        )}
        <button type="submit" disabled={dispEquipos.length===0} className={btnPrimary+" w-full"}>Confirmar Reserva</button>
      </form>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// HU-007  CALENDARIO
// ═══════════════════════════════════════════════════════════════════

function CalendarioTab({ equipos, reservas, bloques, onBack }: { equipos:Equipment[]; reservas:Reservation[]; bloques:AvailabilityBlock[]; onBack?: () => void }) {
  const [equipoId, setEquipoId] = useState<number>(equipos[0]?.id??0);
  const getReserva = (fecha:string,hora:string) => reservas.find((r)=>r.estado==="Activa"&&r.equipoId===equipoId&&r.fecha===fecha&&hora>=r.horaInicio&&hora<r.horaFin);
  const isBlocked = (fecha:string,hora:string) => { const dayName=DAYS_OF_WEEK[WEEK_DATES.indexOf(fecha)]??"-"; return !bloques.some((b)=>b.equipoId===equipoId&&b.dia===dayName&&hora>=b.horaInicio&&hora<b.horaFin); };
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <PageHeader title="Calendario de Reservas" sub="HU-007 — Semana 13–18 julio 2026" onBack={onBack}/>
        <select value={equipoId} onChange={(e)=>setEquipoId(+e.target.value)} className="text-sm bg-white border border-border rounded-lg px-3 py-2 text-foreground outline-none focus:ring-2 focus:ring-primary/20">{equipos.map((eq)=><option key={eq.id} value={eq.id}>{eq.nombre}</option>)}</select>
      </div>
      <div className="rounded-xl border border-border overflow-auto bg-white shadow-sm">
        <table className="w-full text-xs min-w-[640px]">
          <thead><tr className="bg-secondary border-b border-border"><th className="px-3 py-2.5 text-left text-muted-foreground font-semibold w-14">Hora</th>{WEEK_DAYS_LABELS.map((d,i)=><th key={d} className={`px-2 py-2.5 text-center font-semibold ${WEEK_DATES[i]===TODAY?"text-primary":"text-muted-foreground"}`}>{d}<span className="block text-[10px] font-normal">{WEEK_DATES[i].slice(8)}/07</span></th>)}</tr></thead>
          <tbody>
            {HOURS.map((hora)=>(
              <tr key={hora} className="border-b border-border last:border-0">
                <td className="px-3 py-2 text-muted-foreground font-medium">{hora}</td>
                {WEEK_DATES.map((fecha)=>{const r=getReserva(fecha,hora);const blocked=isBlocked(fecha,hora);return(<td key={fecha} className={`px-1.5 py-1.5 text-center ${r?"bg-primary/10":blocked?"bg-gray-50":""}`}>{r&&<div className="bg-primary/20 border border-primary/30 rounded px-1.5 py-1 text-primary text-[10px] leading-tight"><div className="font-semibold truncate">{r.responsable.split(" ")[0]}</div><div className="text-primary/70">{r.horaInicio}–{r.horaFin}</div></div>}{!r&&blocked&&<span className="text-[10px] text-muted-foreground/40">—</span>}</td>);})}</tr>
            ))}
          </tbody>
        </table>
        <div className="flex gap-4 px-4 py-2 border-t border-border text-[10px] text-muted-foreground"><span><span className="inline-block w-2 h-2 rounded bg-primary/20 mr-1"/>Reservado</span><span><span className="inline-block w-2 h-2 rounded bg-gray-100 mr-1"/>Fuera de horario</span></div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// HU-008…009 / HU-014…016  MIS RESERVAS
// ═══════════════════════════════════════════════════════════════════

function MisReservasTab({ role, currentUser, equipos, reservas, setReservas, setEquipos, showToast, pushNotif, sysUsers, onBack }: SharedProps & { onBack?: () => void }) {
  const isTec = role==="tecnico";
  const [cancelModal, setCancelModal] = useState<{id:number;forced:boolean}|null>(null);
  const [motivo, setMotivo] = useState("");
  const [checkoutModal, setCheckoutModal] = useState<number|null>(null);
  const [checkoutForm, setCheckoutForm] = useState<{estado:EstadoCheckout;obs:string}>({estado:"Limpio y Operativo",obs:""});
  const [checklistModal, setChecklistModal] = useState<number|null>(null);
  const [checklistVals, setChecklistVals] = useState<Record<string,boolean>>({});
  const [autoclave, setAutoclave] = useState<number|null>(null);
  const [autoclaveDest, setAutoclaveDest] = useState<string[]>([]);

  const visible = reservas.filter((r)=>r.estado==="Activa"&&(isTec||r.responsableId===currentUser.id));
  const getEquipo = (id:number)=>equipos.find((e)=>e.id===id);

  const doCancel = () => {
    if (!cancelModal) return;
    if (cancelModal.forced&&!motivo.trim()) { showToast("El motivo es obligatorio.","err"); return; }
    setReservas((p)=>p.map((r)=>r.id===cancelModal.id?{...r,estado:"Cancelada",motivoCancelacion:motivo||undefined}:r));
    showToast(cancelModal.forced?"Cancelación forzada registrada.":"Turno cancelado.");
    setCancelModal(null); setMotivo("");
  };

  const doCheckout = (reservaId:number) => {
    const r=reservas.find((rv)=>rv.id===reservaId); if(!r) return;
    setReservas((p)=>p.map((rv)=>rv.id===reservaId?{...rv,estado:"Finalizada",checkoutEstado:checkoutForm.estado,checkoutObservaciones:checkoutForm.obs}:rv));
    if (checkoutForm.estado==="Con Daños") {
      setEquipos((p)=>p.map((e)=>e.id===r.equipoId?{...e,estado:"En Mantenimiento"}:e));
      pushNotif("USR-01",`Reporte de daño en ${getEquipo(r.equipoId)?.nombre}. Puesto en Mantenimiento.`);
      showToast("Equipo en Mantenimiento. Técnico notificado.","warn");
    } else { showToast("Check-out registrado."); }
    setCheckoutModal(null);
  };

  const checklistComplete = Object.values(checklistVals).length===CHECKLIST_ITEMS.length&&Object.values(checklistVals).every(Boolean);

  const doStartUse = (reservaId:number) => {
    if (!checklistComplete) { showToast("Completa todos los ítems del checklist.","err"); return; }
    setReservas((p)=>p.map((r)=>r.id===reservaId?{...r,checklistCompletado:true,checklistRespuestas:checklistVals}:r));
    showToast("Checklist confirmado. Puedes iniciar el uso.");
    setChecklistModal(null); setChecklistVals({});
  };

  const doAutoclave = (reservaId:number) => {
    const hora=new Date().toLocaleTimeString("es-VE",{hour:"2-digit",minute:"2-digit"});
    setReservas((p)=>p.map((rv)=>rv.id===reservaId?{...rv,cicloFinalizado:true,cicloHora:hora}:rv));
    autoclaveDest.filter(Boolean).forEach((uid)=>pushNotif(uid,`Tu material ya fue autoclavado a las ${hora}. Por favor, acércate a la zona de lavado.`));
    showToast(`Ciclo registrado. ${autoclaveDest.filter(Boolean).length} usuario(s) notificados.`);
    setAutoclave(null); setAutoclaveDest([]);
  };

  return (
    <div className="space-y-4">
      <PageHeader title={isTec?"Todas las Reservas Activas":"Mis Reservas"} sub="HU-008/009/014/015/016" onBack={onBack}/>
      {cancelModal && <Modal onClose={()=>{setCancelModal(null);setMotivo("");}}>
        <div className="p-6"><div className="flex gap-3 mb-4"><AlertTriangle size={18} className={cancelModal.forced?"text-red-500":"text-amber-500"}/><div><p className="text-sm font-semibold mb-1">{cancelModal.forced?"Forzar Cancelación — HU-009":"Cancelar Turno — HU-008"}</p><p className="text-xs text-muted-foreground">{cancelModal.forced?"El motivo se guarda para auditoría.":"Libera el turno para otros."}</p></div></div>
          {cancelModal.forced&&<textarea rows={3} value={motivo} onChange={(e)=>setMotivo(e.target.value)} placeholder="Motivo operativo…" className={inputCls+" resize-none mb-3"}/>}
          <div className="flex gap-2"><button onClick={()=>{setCancelModal(null);setMotivo("");}} className={btnGhost+" flex-1"}>Volver</button><button onClick={doCancel} className="flex-1 px-4 py-2.5 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition-all">{cancelModal.forced?"Forzar":"Cancelar"}</button></div>
        </div>
      </Modal>}
      {checkoutModal!==null && <Modal onClose={()=>setCheckoutModal(null)}>
        <div className="p-6 space-y-4"><h3 className="font-semibold text-sm">Check-out de Equipo — HU-014</h3>
          <Field label="Estado del equipo *"><select value={checkoutForm.estado} onChange={(e)=>setCheckoutForm({...checkoutForm,estado:e.target.value as EstadoCheckout})} className={inputCls}><option>Limpio y Operativo</option><option>Sucio</option><option>Con Daños</option></select></Field>
          <Field label="Observaciones"><textarea rows={3} value={checkoutForm.obs} onChange={(e)=>setCheckoutForm({...checkoutForm,obs:e.target.value})} className={inputCls+" resize-none"} placeholder="Condiciones de entrega…"/></Field>
          {checkoutForm.estado==="Con Daños"&&<div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700"><AlertTriangle size={12} className="shrink-0 mt-0.5"/>El equipo pasará a "En Mantenimiento" y se notificará al Técnico.</div>}
          <div className="flex gap-2"><button onClick={()=>setCheckoutModal(null)} className={btnGhost+" flex-1"}>Cancelar</button><button onClick={()=>doCheckout(checkoutModal!)} className={btnPrimary+" flex-1"}>Enviar</button></div>
        </div>
      </Modal>}
      {checklistModal!==null && <Modal onClose={()=>{setChecklistModal(null);setChecklistVals({});}}>
        <div className="p-6"><h3 className="font-semibold text-sm mb-1">Checklist Pre-Uso — HU-016</h3><p className="text-xs text-muted-foreground mb-4">Confirma que tienes todo listo.</p>
          <div className="space-y-2 mb-5">{CHECKLIST_ITEMS.map((item)=><label key={item} className="flex items-center gap-3 cursor-pointer"><div onClick={()=>setChecklistVals((p)=>({...p,[item]:!p[item]}))} className={`w-4 h-4 rounded flex items-center justify-center border transition-all shrink-0 ${checklistVals[item]?"bg-primary border-primary":"border-border bg-white"}`}>{checklistVals[item]&&<Check size={10} className="text-white"/>}</div><span className="text-sm">{item}</span></label>)}</div>
          <button onClick={()=>doStartUse(checklistModal!)} disabled={!checklistComplete} className={btnPrimary+" w-full"}>{checklistComplete?"✓ Iniciar Uso":"Marca todos los ítems"}</button>
        </div>
      </Modal>}
      {autoclave!==null && <Modal onClose={()=>{setAutoclave(null);setAutoclaveDest([]);}}>
        <div className="p-6"><h3 className="font-semibold text-sm mb-1">Ciclo Finalizado — HU-015</h3><p className="text-xs text-muted-foreground mb-4">Selecciona usuarios dueños del material.</p>
          <div className="space-y-2 mb-4">{["USR-02","USR-03","USR-05","USR-06"].map((uid)=>{const u=SEED_USERS.find((u)=>u.id===uid);return u?<label key={uid} className="flex items-center gap-3 cursor-pointer"><div onClick={()=>setAutoclaveDest((p)=>p.includes(uid)?p.filter((x)=>x!==uid):[...p,uid])} className={`w-4 h-4 rounded flex items-center justify-center border transition-all shrink-0 ${autoclaveDest.includes(uid)?"bg-primary border-primary":"border-border bg-white"}`}>{autoclaveDest.includes(uid)&&<Check size={10} className="text-white"/>}</div><span className="text-sm">{u.nombre}</span></label>:null;})}</div>
          <div className="flex gap-2"><button onClick={()=>{setAutoclave(null);setAutoclaveDest([]);}} className={btnGhost+" flex-1"}>Cancelar</button><button onClick={()=>doAutoclave(autoclave!)} className={btnPrimary+" flex-1"}>Registrar y Notificar</button></div>
        </div>
      </Modal>}
      {visible.length===0 ? <div className="flex flex-col items-center justify-center py-20 gap-2"><Calendar size={28} className="text-muted-foreground"/><p className="text-sm text-muted-foreground">No hay reservas activas.</p></div>
        : <div className="space-y-3">{visible.map((r)=>{
          const eq=getEquipo(r.equipoId);
          const isCabina=eq?.nombre.toLowerCase().includes("cabina");
          const isAuto=eq?.nombre.toLowerCase().includes("autoclave");
          const isMine=r.responsableId===currentUser.id;
          const canForce=isTec&&!isMine;
          return <div key={r.id} className="bg-white border border-border rounded-xl p-4 flex flex-wrap gap-4 items-start justify-between shadow-sm">
            <div className="space-y-1 flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap"><span className="font-semibold text-sm">{eq?.nombre??"-"}</span><Badge color="bg-green-100 text-green-700">Activa</Badge>{r.integrantes.length>0&&<Badge color="bg-violet-100 text-violet-700">Grupal·{r.integrantes.length+1}p</Badge>}{r.checklistCompletado&&<Badge color="bg-blue-100 text-blue-700">✓ Checklist</Badge>}{r.cicloFinalizado&&<Badge color="bg-orange-100 text-orange-700">Ciclo {r.cicloHora}</Badge>}</div>
              <p className="text-xs text-muted-foreground">{r.fecha} · {r.horaInicio}–{r.horaFin} · <span className="text-foreground font-medium">{r.responsable}</span></p>
              <p className="text-xs text-muted-foreground truncate">{r.motivo}</p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              {isMine&&isCabina&&!r.checklistCompletado&&<button onClick={()=>{setChecklistVals({});setChecklistModal(r.id);}} className="px-2.5 py-1.5 rounded-md text-xs bg-blue-100 border border-blue-200 text-blue-700 hover:bg-blue-200 transition-all">Checklist</button>}
              {(isMine||isTec)&&isAuto&&!r.cicloFinalizado&&<button onClick={()=>setAutoclave(r.id)} className="px-2.5 py-1.5 rounded-md text-xs bg-orange-100 border border-orange-200 text-orange-700 hover:bg-orange-200 transition-all">Ciclo Fin.</button>}
              {isMine&&<button onClick={()=>{setCheckoutForm({estado:"Limpio y Operativo",obs:""});setCheckoutModal(r.id);}} className="px-2.5 py-1.5 rounded-md text-xs bg-green-100 border border-green-200 text-green-700 hover:bg-green-200 transition-all">Check-out</button>}
              {(isMine||canForce)&&<button onClick={()=>setCancelModal({id:r.id,forced:canForce})} className="flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs border border-red-200 text-red-600 hover:bg-red-50 transition-all"><X size={10}/>{canForce?"Forzar":"Cancelar"}</button>}
            </div>
          </div>;
        })}</div>}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// HU-010  USUARIOS & PERMISOS
// ═══════════════════════════════════════════════════════════════════

const RESERVABLE_ROLES: Role[] = ["tecnico","tesista","docente","estudiante"];

function UsuariosTab({ role, currentUser, equipos, equipmentPermisos, setEquipmentPermisos, auditLog, setAuditLog, showToast, onBack }: SharedProps & { onBack?: () => void }) {
  if (role!=="tecnico") return <Restricted msg="Solo el Técnico puede gestionar permisos (HU-010)."/>;

  const toggle = (equipoId: number, targetRole: Role) => {
    const current: Role[] = equipmentPermisos[equipoId] ?? [];
    const isOn = current.includes(targetRole);
    const next = isOn ? current.filter((r) => r!==targetRole) : [...current, targetRole];
    setEquipmentPermisos((p) => ({ ...p, [equipoId]: next }));
    const eq = equipos.find((e) => e.id===equipoId);
    setAuditLog((p) => [{
      id: Date.now(), tecnicoId: currentUser.id, usuarioAfectadoId: targetRole,
      cambio: `${eq?.nombre}: ${ROLE_LABELS[targetRole]} → ${!isOn ? "Permitido" : "Bloqueado"}`,
      timestamp: new Date().toLocaleString("es-VE"),
    }, ...p]);
    showToast(`${ROLE_LABELS[targetRole]} ${!isOn?"habilitado":"bloqueado"} en ${eq?.nombre}.`);
  };

  const roleColors: Record<Role, string> = {
    tecnico: "bg-green-100 text-green-700",
    tesista: "bg-violet-100 text-violet-700",
    docente: "bg-blue-100 text-blue-700",
    estudiante: "bg-orange-100 text-orange-700",
    coordinador: "",
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Permisos de Reserva por Equipo" sub="HU-010 — Activa o desactiva cada rol para cada equipo" onBack={onBack}/>

      <div className="space-y-3">
        {equipos.filter((e) => e.activo).map((eq) => {
          const allowed: Role[] = equipmentPermisos[eq.id] ?? [];
          return (
            <div key={eq.id} className="bg-white border border-border rounded-xl overflow-hidden shadow-sm">
              <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-secondary">
                <div className="flex items-center gap-3">
                  <EstadoBadge estado={eq.estado}/>
                  <span className="font-semibold text-sm">{eq.nombre}</span>
                </div>
                <span className="text-xs text-muted-foreground">
                  {allowed.length === 0
                    ? <span className="text-red-600 font-medium">Nadie puede reservar</span>
                    : <span>{allowed.map((r) => (ROLE_LABELS[r] ?? r).split(" ")[0]).join(", ")}</span>
                  }
                </span>
              </div>
              <div className="divide-y divide-border">
                {RESERVABLE_ROLES.map((targetRole) => {
                  const isOn = allowed.includes(targetRole);
                  return (
                    <div key={targetRole} className="flex items-center justify-between px-4 py-3.5 hover:bg-secondary/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${roleColors[targetRole]}`}>
                          {ROLE_LABELS[targetRole]}
                        </span>
                        <span className={`text-xs ${isOn ? "text-foreground" : "text-muted-foreground line-through"}`}>
                          {isOn ? "Puede reservar este equipo" : "Sin acceso"}
                        </span>
                      </div>
                      <button
                        onClick={() => toggle(eq.id, targetRole)}
                        className={`relative w-11 h-6 rounded-full transition-all duration-200 ${isOn ? "bg-primary" : "bg-gray-200"}`}
                      >
                        <span className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all duration-200 ${isOn ? "left-6" : "left-1"}`}/>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {auditLog.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">Log de Auditoría</h3>
          <div className="rounded-xl border border-border overflow-hidden bg-white shadow-sm">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-secondary border-b border-border">
                  {["Técnico","Rol afectado","Cambio","Timestamp"].map((h) => (
                    <th key={h} className="text-left px-4 py-2.5 font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {auditLog.map((l) => (
                  <tr key={l.id} className="border-b border-border last:border-0 hover:bg-secondary/50">
                    <td className="px-4 py-2.5 text-muted-foreground">{l.tecnicoId}</td>
                    <td className="px-4 py-2.5 font-medium">{ROLE_LABELS[l.usuarioAfectadoId as Role] ?? l.usuarioAfectadoId}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{l.cambio}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{l.timestamp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// HU-022 / HU-023 / HU-024 / HU-027 / HU-034  INVENTARIO
// ═══════════════════════════════════════════════════════════════════

function InventarioTab({ role, currentUser, insumos, setInsumos, kardex, setKardex, materiales, setMateriales, anaqueles, niveles, secciones, showToast, pushNotif, onBack }: SharedProps & { onBack?: () => void }) {
  const isTec = role==="tecnico";
  const canRegPropio = role==="tesista"||role==="docente";

  const [ingresoModal, setIngresoModal] = useState(false);
  const [propioModal, setPropioModal] = useState(false);
  const [ingresoForm, setIngresoForm] = useState({ insumoId:"", cantidad:1, lote:"", fechaCaducidad:"", anaquelId:"", nivelId:"", seccionId:"" });
  const [propioForm, setPropioForm] = useState({ nombre:"", cantidad:1, unidad:"", categoria:"Sales" as CategoriaInsumo, esDonacion:false });

  const nivelesDisp = niveles.filter((n)=>n.anaquelId===+ingresoForm.anaquelId&&n.activo);
  const seccionesDisp = secciones.filter((s)=>{
    if (s.nivelId!==+ingresoForm.nivelId||!s.activo) return false;
    const ins=insumos.find((i)=>i.id===+ingresoForm.insumoId);
    return ins?s.tipoInsumo===ins.categoria:true;
  });

  const submitIngreso = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ingresoForm.insumoId||!ingresoForm.lote) { showToast("Todos los campos son obligatorios.","err"); return; }
    const entry: KardexEntry = { id:Date.now(), insumoId:+ingresoForm.insumoId, tipo:"Ingreso", cantidad:ingresoForm.cantidad, lote:ingresoForm.lote, fechaCaducidad:ingresoForm.fechaCaducidad||undefined, usuarioId:currentUser.id, timestamp:new Date().toLocaleString("es-VE") };
    setKardex((p)=>[entry,...p]);
    setInsumos((p)=>p.map((i)=>i.id===+ingresoForm.insumoId?{...i,stock:i.stock+ingresoForm.cantidad,lote:ingresoForm.lote,fechaCaducidad:ingresoForm.fechaCaducidad||i.fechaCaducidad,ubicacion:{anaquelId:+ingresoForm.anaquelId||i.ubicacion.anaquelId,nivelId:+ingresoForm.nivelId||i.ubicacion.nivelId,seccionId:+ingresoForm.seccionId||i.ubicacion.seccionId}}:i));
    showToast("Ingreso de stock registrado en Kardex."); setIngresoModal(false);
    setIngresoForm({insumoId:"",cantidad:1,lote:"",fechaCaducidad:"",anaquelId:"",nivelId:"",seccionId:""});
  };

  const submitPropio = (e: React.FormEvent) => {
    e.preventDefault();
    if (!propioForm.nombre.trim()||!propioForm.unidad.trim()) { showToast("Nombre y unidad son obligatorios.","err"); return; }
    const nuevo: MaterialPropio = { id:Date.now(), ...propioForm, propietarioId:currentUser.id, propietarioNombre:currentUser.nombre, estado:propioForm.esDonacion?"Pendiente Aprobación":"Uso Exclusivo" };
    setMateriales((p)=>[...p,nuevo]);
    if (propioForm.esDonacion) { pushNotif("USR-01",`${currentUser.nombre} desea donar "${propioForm.nombre}" al inventario general. Pendiente de aprobación.`); showToast("Material registrado. Técnico notificado sobre la donación."); }
    else { showToast("Material registrado con estado 'Uso Exclusivo'."); }
    setPropioModal(false);
    setPropioForm({nombre:"",cantidad:1,unidad:"",categoria:"Sales",esDonacion:false});
  };

  const aprobarDonacion = (id:number) => {
    const m=materiales.find((m)=>m.id===id); if(!m) return;
    setMateriales((p)=>p.map((mp)=>mp.id===id?{...mp,estado:"Aprobada al Stock"}:mp));
    const exists=insumos.find((i)=>i.nombre===m.nombre);
    if (exists) { setInsumos((p)=>p.map((i)=>i.nombre===m.nombre?{...i,stock:i.stock+m.cantidad}:i)); }
    else { setInsumos((p)=>[...p,{id:Date.now(),nombre:m.nombre,unidad:m.unidad,stock:m.cantidad,puntoReorden:0,categoria:m.categoria,ubicacion:{anaquelId:null,nivelId:null,seccionId:null}}]); }
    showToast("Donación aprobada e ingresada al stock oficial.");
  };

  const getUbicacion = (ins:Insumo) => {
    const a=anaqueles.find((a)=>a.id===ins.ubicacion.anaquelId);
    const n=niveles.find((n)=>n.id===ins.ubicacion.nivelId);
    const s=secciones.find((sc)=>sc.id===ins.ubicacion.seccionId);
    if (!a) return "—";
    return [a.codigo, n?`Piso ${n.numero}`:"", s?s.nombre:""].filter(Boolean).join(" › ");
  };

  const isCritico = (ins:Insumo) => ins.stock<=ins.puntoReorden;
  const myMateriales = isTec ? materiales : materiales.filter((m)=>m.propietarioId===currentUser.id);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <PageHeader title="Inventario de Insumos y Reactivos" sub="HU-022/023/024/027/034" onBack={onBack}/>
        <div className="flex gap-2">
          {canRegPropio&&<button onClick={()=>setPropioModal(true)} className={btnGhost+" flex items-center gap-1.5 text-sm"}><Plus size={12}/>Material Propio</button>}
          {isTec&&<button onClick={()=>setIngresoModal(true)} className={btnPrimary}><span className="flex items-center gap-1.5"><Plus size={12}/>Ingreso de Stock</span></button>}
        </div>
      </div>

      {ingresoModal&&isTec&&<Modal onClose={()=>setIngresoModal(false)}>
        <div className="p-6">
          <h3 className="font-semibold text-sm mb-4">Ingreso de Stock — HU-022</h3>
          <form onSubmit={submitIngreso} className="space-y-4">
            <Field label="Ítem *"><select value={ingresoForm.insumoId} onChange={(e)=>setIngresoForm({...ingresoForm,insumoId:e.target.value,anaquelId:"",nivelId:"",seccionId:""})} required className={inputCls}><option value="">— Seleccionar —</option>{insumos.map((i)=><option key={i.id} value={i.id}>{i.nombre}</option>)}</select></Field>
            <Field label="Cantidad *"><input type="number" min={1} value={ingresoForm.cantidad} onChange={(e)=>setIngresoForm({...ingresoForm,cantidad:+e.target.value})} required className={inputCls}/></Field>
            <Field label="Lote *"><input value={ingresoForm.lote} onChange={(e)=>setIngresoForm({...ingresoForm,lote:e.target.value})} required className={inputCls} placeholder="LT-2026-001"/></Field>
            <Field label="Fecha caducidad"><input type="date" value={ingresoForm.fechaCaducidad} onChange={(e)=>setIngresoForm({...ingresoForm,fechaCaducidad:e.target.value})} className={inputCls}/></Field>
            <div className="border-t border-border pt-4 space-y-3">
              <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold">Ubicación física — HU-034</p>
              <Field label="Anaquel"><select value={ingresoForm.anaquelId} onChange={(e)=>setIngresoForm({...ingresoForm,anaquelId:e.target.value,nivelId:"",seccionId:""})} className={inputCls}><option value="">— Seleccionar anaquel —</option>{anaqueles.filter((a)=>a.activo).map((a)=><option key={a.id} value={a.id}>{a.codigo} – {a.nombre}</option>)}</select></Field>
              {ingresoForm.anaquelId&&<Field label="Nivel"><select value={ingresoForm.nivelId} onChange={(e)=>setIngresoForm({...ingresoForm,nivelId:e.target.value,seccionId:""})} className={inputCls}><option value="">— Seleccionar nivel —</option>{nivelesDisp.map((n)=><option key={n.id} value={n.id}>Piso {n.numero}</option>)}</select></Field>}
              {ingresoForm.nivelId&&<Field label="Sección (filtrada por categoría)"><select value={ingresoForm.seccionId} onChange={(e)=>setIngresoForm({...ingresoForm,seccionId:e.target.value})} className={inputCls}><option value="">— Seleccionar sección —</option>{seccionesDisp.map((s)=><option key={s.id} value={s.id}>{s.nombre} ({s.tipoInsumo})</option>)}</select></Field>}
            </div>
            <div className="flex gap-2 pt-1"><button type="button" onClick={()=>setIngresoModal(false)} className={btnGhost+" flex-1"}>Cancelar</button><button type="submit" className={btnPrimary+" flex-1"}>Registrar Ingreso</button></div>
          </form>
        </div>
      </Modal>}

      {propioModal&&<Modal onClose={()=>setPropioModal(false)}>
        <div className="p-6">
          <h3 className="font-semibold text-sm mb-4">Registrar Material Propio — HU-023</h3>
          <form onSubmit={submitPropio} className="space-y-4">
            <Field label="Nombre del material *"><input value={propioForm.nombre} onChange={(e)=>setPropioForm({...propioForm,nombre:e.target.value})} required className={inputCls} placeholder="Ej. Frascos de vidrio 500mL"/></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Cantidad *"><input type="number" min={1} value={propioForm.cantidad} onChange={(e)=>setPropioForm({...propioForm,cantidad:+e.target.value})} required className={inputCls}/></Field>
              <Field label="Unidad *"><input value={propioForm.unidad} onChange={(e)=>setPropioForm({...propioForm,unidad:e.target.value})} required className={inputCls} placeholder="unidad, gramo…"/></Field>
            </div>
            <Field label="Categoría"><select value={propioForm.categoria} onChange={(e)=>setPropioForm({...propioForm,categoria:e.target.value as CategoriaInsumo})} className={inputCls}>{CATEGORIAS.map((c)=><option key={c}>{c}</option>)}</select></Field>
            <label className="flex items-center gap-3 cursor-pointer">
              <div onClick={()=>setPropioForm((p)=>({...p,esDonacion:!p.esDonacion}))} className={`w-4 h-4 rounded flex items-center justify-center border transition-all shrink-0 ${propioForm.esDonacion?"bg-primary border-primary":"border-border bg-white"}`}>{propioForm.esDonacion&&<Check size={10} className="text-white"/>}</div>
              <div><span className="text-sm font-medium">Donar al laboratorio</span><p className="text-xs text-muted-foreground">Notifica al Técnico para aprobación al stock general.</p></div>
            </label>
            <div className="flex gap-2 pt-1"><button type="button" onClick={()=>setPropioModal(false)} className={btnGhost+" flex-1"}>Cancelar</button><button type="submit" className={btnPrimary+" flex-1"}>Registrar</button></div>
          </form>
        </div>
      </Modal>}

      {(isTec||role==="coordinador")&&<div className="space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Catálogo Oficial de Stock por Categoría — HU-024</h3>
          {insumos.some(isCritico)&&(
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs font-medium border border-red-200">
              <AlertTriangle size={11}/>{insumos.filter(isCritico).length} ítem(s) con stock crítico
            </span>
          )}
        </div>
        {CATEGORIAS.map(cat => {
          const items = insumos.filter(ins => ins.categoria === cat);
          if (items.length === 0) return null;
          const critCount = items.filter(isCritico).length;
          const CAT_COLOR: Record<CategoriaInsumo, string> = {
            "Sales":           "bg-blue-50   text-blue-700   border-blue-200",
            "Ácidos":          "bg-orange-50 text-orange-700 border-orange-200",
            "Hormonas":        "bg-pink-50   text-pink-700   border-pink-200",
            "Medios de cultivo":"bg-emerald-50 text-emerald-700 border-emerald-200",
            "Implementos":     "bg-teal-50   text-teal-700   border-teal-200",
            "Otros":           "bg-gray-50   text-gray-600   border-gray-200",
          };
          return (
            <div key={cat} className="rounded-xl border border-border overflow-hidden bg-white shadow-sm">
              {/* Cabecera de categoría */}
              <div className={`flex items-center justify-between px-4 py-2.5 border-b ${CAT_COLOR[cat]}`}>
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-bold uppercase tracking-widest`}>{cat}</span>
                  <span className="text-xs opacity-70">· {items.length} ítem(s)</span>
                </div>
                {critCount > 0 && (
                  <span className="flex items-center gap-1 text-red-600 text-xs font-medium">
                    <AlertTriangle size={11}/>{critCount} crítico(s)
                  </span>
                )}
              </div>
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-secondary/60 border-b border-border">
                    {["Nombre del Insumo","Stock actual","Punto de Reorden","Ubicación física","Lote","Caducidad"].map(h => (
                      <th key={h} className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {items.map(ins => {
                    const critico = isCritico(ins);
                    const venceProximo = ins.fechaCaducidad && ins.fechaCaducidad <= "2026-09-01";
                    return (
                      <tr key={ins.id} className={`border-b border-border last:border-0 transition-colors ${critico ? "bg-red-50/60 hover:bg-red-50" : "hover:bg-secondary/40"}`}>
                        <td className="px-4 py-3 font-medium text-sm">
                          <div className="flex items-center gap-2">
                            {critico && <AlertTriangle size={13} className="text-red-500 shrink-0"/>}
                            {ins.nombre}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`font-semibold text-sm ${critico ? "text-red-600" : "text-foreground"}`}>
                            {ins.stock} {ins.unidad}
                          </span>
                          {critico && <span className="ml-1.5 text-[10px] text-red-500 font-medium">¡Stock bajo!</span>}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground text-sm">{ins.puntoReorden} {ins.unidad}</td>
                        <td className="px-4 py-3 text-muted-foreground text-sm">{getUbicacion(ins)}</td>
                        <td className="px-4 py-3 text-muted-foreground text-xs font-mono">{ins.lote ?? "—"}</td>
                        <td className="px-4 py-3">
                          {ins.fechaCaducidad ? (
                            <span className={`text-xs font-medium ${venceProximo ? "text-amber-600" : "text-muted-foreground"}`}>
                              {venceProximo && "⚠ "}{ins.fechaCaducidad}
                            </span>
                          ) : <span className="text-muted-foreground text-xs">—</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          );
        })}
      </div>}

      {myMateriales.length>0&&<div>
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">Materiales Propios — HU-023</h3>
        <div className="rounded-xl border border-border overflow-hidden bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead><tr className="bg-secondary border-b border-border">{["Material","Propietario","Cantidad","Estado","Acción"].map((h)=><th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>)}</tr></thead>
            <tbody>{myMateriales.map((m)=>{
              const estadoColor: Record<string,string> = {"Uso Exclusivo":"bg-blue-100 text-blue-700","Pendiente Aprobación":"bg-amber-100 text-amber-700","Aprobada al Stock":"bg-green-100 text-green-700"};
              return <tr key={m.id} className="border-b border-border last:border-0 hover:bg-secondary/50 transition-colors">
                <td className="px-4 py-3 font-medium text-sm">{m.nombre}</td>
                <td className="px-4 py-3 text-muted-foreground text-sm">{m.propietarioNombre}</td>
                <td className="px-4 py-3 text-muted-foreground text-sm">{m.cantidad} {m.unidad}</td>
                <td className="px-4 py-3"><Badge color={estadoColor[m.estado]??""} >{m.estado}</Badge></td>
                <td className="px-4 py-3">{isTec&&m.estado==="Pendiente Aprobación"&&<button onClick={()=>aprobarDonacion(m.id)} className="px-2.5 py-1 rounded-md text-xs bg-green-100 text-green-700 hover:bg-green-200 border border-green-200 transition-all">Aprobar Donación</button>}</td>
              </tr>;
            })}</tbody>
          </table>
        </div>
      </div>}

      {isTec&&<div>
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">Kardex de Movimientos</h3>
        <div className="rounded-xl border border-border overflow-hidden bg-white shadow-sm">
          <table className="w-full text-xs">
            <thead><tr className="bg-secondary border-b border-border">{["Ítem","Tipo","Cantidad","Lote","Caducidad","Registrado","Timestamp"].map((h)=><th key={h} className="text-left px-4 py-2.5 font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>)}</tr></thead>
            <tbody>{kardex.map((k)=>{const ins=insumos.find((i)=>i.id===k.insumoId);const u=SEED_USERS.find((u)=>u.id===k.usuarioId);return<tr key={k.id} className="border-b border-border last:border-0 hover:bg-secondary/50">
              <td className="px-4 py-2.5 font-medium">{ins?.nombre??"-"}</td>
              <td className="px-4 py-2.5"><Badge color={k.tipo==="Ingreso"?"bg-green-100 text-green-700":k.tipo==="Egreso"?"bg-orange-100 text-orange-700":"bg-red-100 text-red-700"}>{k.tipo}</Badge></td>
              <td className="px-4 py-2.5 text-muted-foreground">{k.cantidad} {ins?.unidad}</td>
              <td className="px-4 py-2.5 text-muted-foreground">{k.lote??"-"}</td>
              <td className="px-4 py-2.5 text-muted-foreground">{k.fechaCaducidad??"-"}</td>
              <td className="px-4 py-2.5 text-muted-foreground">{u?.nombre??k.usuarioId}</td>
              <td className="px-4 py-2.5 text-muted-foreground">{k.timestamp}</td>
            </tr>;})}
            </tbody>
          </table>
        </div>
      </div>}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// HU-029…033  ESPACIOS
// ═══════════════════════════════════════════════════════════════════

function EspaciosTab({ role, equipos, insumos, anaqueles, setAnaqueles, niveles, setNiveles, secciones, setSecciones, proyectos, setProyectos, sysUsers, showToast, onBack }: SharedProps & { onBack?: () => void }) {
  if (role!=="tecnico") return <Restricted msg="Solo el Técnico puede gestionar espacios físicos."/>;

  const [subTab, setSubTab] = useState<"mapa"|"anaqueles"|"proyectos">("mapa");
  const [anaquelForm, setAnaquelForm] = useState({ codigo:"", nombre:"", ubicacion:"" });
  const [showAnaquelForm, setShowAnaquelForm] = useState(false);
  const [nivelForm, setNivelForm] = useState({ anaquelId:"", numero:1, capacidad:3 });
  const [showNivelForm, setShowNivelForm] = useState(false);
  const [seccionForm, setSeccionForm] = useState({ nivelId:"", nombre:"", tipoInsumo:"Sales" as CategoriaInsumo });
  const [showSeccionForm, setShowSeccionForm] = useState(false);
  const [proyectoAsign, setProyectoAsign] = useState<{id:number;anaquelId:string;nivelId:string}|null>(null);

  const submitAnaquel = (e: React.FormEvent) => {
    e.preventDefault();
    if (anaqueles.some((a)=>a.codigo===anaquelForm.codigo)) { showToast("El código de anaquel ya existe.","err"); return; }
    setAnaqueles((p)=>[...p,{id:Date.now(),codigo:anaquelForm.codigo,nombre:anaquelForm.nombre,ubicacionGeneral:anaquelForm.ubicacion,activo:true}]);
    showToast("Anaquel registrado."); setShowAnaquelForm(false);
    setAnaquelForm({codigo:"",nombre:"",ubicacion:""});
  };

  const submitNivel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nivelForm.anaquelId) { showToast("Selecciona un anaquel.","err"); return; }
    const dup=niveles.some((n)=>n.anaquelId===+nivelForm.anaquelId&&n.numero===nivelForm.numero);
    if (dup) { showToast("Ese número de nivel ya existe en este anaquel.","err"); return; }
    setNiveles((p)=>[...p,{id:Date.now(),anaquelId:+nivelForm.anaquelId,numero:nivelForm.numero,capacidadMaxSecciones:nivelForm.capacidad,activo:true}]);
    showToast("Nivel registrado."); setShowNivelForm(false);
    setNivelForm({anaquelId:"",numero:1,capacidad:3});
  };

  const submitSeccion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!seccionForm.nivelId) { showToast("Selecciona un nivel.","err"); return; }
    const nivel=niveles.find((n)=>n.id===+seccionForm.nivelId);
    const cuenta=secciones.filter((s)=>s.nivelId===+seccionForm.nivelId&&s.activo).length;
    if (nivel&&cuenta>=nivel.capacidadMaxSecciones) { showToast(`Nivel al máximo (${nivel.capacidadMaxSecciones} secciones).`,"err"); return; }
    setSecciones((p)=>[...p,{id:Date.now(),nivelId:+seccionForm.nivelId,nombre:seccionForm.nombre,tipoInsumo:seccionForm.tipoInsumo,activo:true}]);
    showToast("Sección registrada."); setShowSeccionForm(false);
    setSeccionForm({nivelId:"",nombre:"",tipoInsumo:"Sales"});
  };

  const inactivarAnaquel = (id:number) => {
    const tieneItems=insumos.some((i)=>i.ubicacion.anaquelId===id);
    if (tieneItems) { showToast("Debe reubicar los ítems antes de inactivar este estante.","err"); return; }
    setAnaqueles((p)=>p.map((a)=>a.id===id?{...a,activo:false}:a));
    setNiveles((p)=>p.map((n)=>n.anaquelId===id?{...n,activo:false}:n));
    const nivIds=niveles.filter((n)=>n.anaquelId===id).map((n)=>n.id);
    setSecciones((p)=>p.map((s)=>nivIds.includes(s.nivelId)?{...s,activo:false}:s));
    showToast("Anaquel y su estructura inactivados (soft-delete en cascada).");
  };

  const guardarAsignacion = () => {
    if (!proyectoAsign) return;
    setProyectos((p)=>p.map((pr)=>pr.id===proyectoAsign.id?{...pr,anaquelId:+proyectoAsign.anaquelId||null,nivelId:+proyectoAsign.nivelId||null}:pr));
    showToast("Espacio asignado al proyecto."); setProyectoAsign(null);
  };

  const getNivelLabel = (nivelId:number|null) => {
    if (!nivelId) return null;
    const n=niveles.find((nv)=>nv.id===nivelId);
    const a=anaqueles.find((an)=>an.id===n?.anaquelId);
    return n&&a?`${a.codigo} › Piso ${n.numero}`:null;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <PageHeader title="Gestión de Espacios Físicos" sub="HU-029–033" onBack={onBack}/>
        <div className="flex gap-1 bg-secondary rounded-lg p-1 border border-border">
          {([["mapa","Mapa"],["anaqueles","Estructura"],["proyectos","Proyectos"]] as const).map(([id,label])=><button key={id} onClick={()=>setSubTab(id)} className={`px-3 py-1.5 rounded-md text-xs transition-all ${subTab===id?"bg-white text-foreground font-semibold shadow-sm border border-border":"text-muted-foreground hover:text-foreground"}`}>{label}</button>)}
        </div>
      </div>

      {subTab==="mapa"&&<div className="space-y-4">
        {anaqueles.filter((a)=>a.activo).map((anaquel)=>{
          const anNiveles=niveles.filter((n)=>n.anaquelId===anaquel.id&&n.activo).sort((a,b)=>a.numero-b.numero);
          return <div key={anaquel.id} className="bg-white border border-border rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div><span className="font-semibold text-sm">{anaquel.nombre}</span><span className="ml-2 text-xs text-muted-foreground">{anaquel.codigo} · {anaquel.ubicacionGeneral}</span></div>
              <IconBtn title="Inactivar" red onClick={()=>inactivarAnaquel(anaquel.id)}><PowerOff size={13}/></IconBtn>
            </div>
            <div className="space-y-2">
              {anNiveles.map((nivel)=>{
                const nSecs=secciones.filter((s)=>s.nivelId===nivel.id&&s.activo);
                return <div key={nivel.id} className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground w-12 shrink-0">Piso {nivel.numero}</span>
                  <div className="flex flex-wrap gap-1.5 flex-1">
                    {nSecs.map((s)=><span key={s.id} className="px-2 py-1 rounded text-xs border border-border bg-secondary text-muted-foreground">{s.nombre}<span className="ml-1 text-[10px] opacity-60">{s.tipoInsumo}</span></span>)}
                    {nSecs.length===0&&<span className="text-xs text-muted-foreground/50 italic">Sin secciones</span>}
                    <span className="text-[10px] text-muted-foreground/40 self-center">{nSecs.length}/{nivel.capacidadMaxSecciones}</span>
                  </div>
                </div>;
              })}
              {anNiveles.length===0&&<p className="text-xs text-muted-foreground/50 italic">Sin niveles registrados</p>}
            </div>
          </div>;
        })}
      </div>}

      {subTab==="anaqueles"&&<div className="space-y-4">
        <div className="flex gap-2 flex-wrap">
          <button onClick={()=>setShowAnaquelForm(true)} className={btnPrimary}><span className="flex items-center gap-1.5"><Plus size={12}/>Nuevo Anaquel</span></button>
          <button onClick={()=>setShowNivelForm(true)} className={btnGhost+" flex items-center gap-1.5"}><Plus size={12}/>Nuevo Nivel</button>
          <button onClick={()=>setShowSeccionForm(true)} className={btnGhost+" flex items-center gap-1.5"}><Plus size={12}/>Nueva Sección</button>
        </div>

        {showAnaquelForm&&<Modal onClose={()=>setShowAnaquelForm(false)}>
          <div className="p-6"><h3 className="font-semibold text-sm mb-4">Registrar Anaquel — HU-030</h3>
            <form onSubmit={submitAnaquel} className="space-y-4">
              <Field label="Código único *"><input value={anaquelForm.codigo} onChange={(e)=>setAnaquelForm({...anaquelForm,codigo:e.target.value.toUpperCase()})} required className={inputCls} placeholder="Ej. L1, B2, CC-A"/></Field>
              <Field label="Nombre descriptivo *"><input value={anaquelForm.nombre} onChange={(e)=>setAnaquelForm({...anaquelForm,nombre:e.target.value})} required className={inputCls} placeholder="Ej. Estante Ácidos"/></Field>
              <Field label="Ubicación general *"><input value={anaquelForm.ubicacion} onChange={(e)=>setAnaquelForm({...anaquelForm,ubicacion:e.target.value})} required className={inputCls} placeholder="Bodega 1, Cuarto de Crecimiento…"/></Field>
              <div className="flex gap-2"><button type="button" onClick={()=>setShowAnaquelForm(false)} className={btnGhost+" flex-1"}>Cancelar</button><button type="submit" className={btnPrimary+" flex-1"}>Guardar</button></div>
            </form>
          </div>
        </Modal>}

        {showNivelForm&&<Modal onClose={()=>setShowNivelForm(false)}>
          <div className="p-6"><h3 className="font-semibold text-sm mb-4">Agregar Nivel — HU-031</h3>
            <form onSubmit={submitNivel} className="space-y-4">
              <Field label="Anaquel *"><select value={nivelForm.anaquelId} onChange={(e)=>setNivelForm({...nivelForm,anaquelId:e.target.value})} required className={inputCls}><option value="">— Seleccionar —</option>{anaqueles.filter((a)=>a.activo).map((a)=><option key={a.id} value={a.id}>{a.codigo} – {a.nombre}</option>)}</select></Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Número de piso *"><input type="number" min={1} value={nivelForm.numero} onChange={(e)=>setNivelForm({...nivelForm,numero:+e.target.value})} required className={inputCls}/></Field>
                <Field label="Máx. secciones *"><input type="number" min={1} max={10} value={nivelForm.capacidad} onChange={(e)=>setNivelForm({...nivelForm,capacidad:+e.target.value})} required className={inputCls}/></Field>
              </div>
              <div className="flex gap-2"><button type="button" onClick={()=>setShowNivelForm(false)} className={btnGhost+" flex-1"}>Cancelar</button><button type="submit" className={btnPrimary+" flex-1"}>Guardar</button></div>
            </form>
          </div>
        </Modal>}

        {showSeccionForm&&<Modal onClose={()=>setShowSeccionForm(false)}>
          <div className="p-6"><h3 className="font-semibold text-sm mb-4">Agregar Sección — HU-032</h3>
            <form onSubmit={submitSeccion} className="space-y-4">
              <Field label="Nivel *"><select value={seccionForm.nivelId} onChange={(e)=>setSeccionForm({...seccionForm,nivelId:e.target.value})} required className={inputCls}><option value="">— Seleccionar —</option>{niveles.filter((n)=>n.activo).map((n)=>{const a=anaqueles.find((a)=>a.id===n.anaquelId);return<option key={n.id} value={n.id}>{a?.codigo} › Piso {n.numero}</option>;})}</select></Field>
              <Field label="Nombre de sección *"><input value={seccionForm.nombre} onChange={(e)=>setSeccionForm({...seccionForm,nombre:e.target.value})} required className={inputCls} placeholder="Izq, Der, Centro…"/></Field>
              <Field label="Tipo de insumo permitido *"><select value={seccionForm.tipoInsumo} onChange={(e)=>setSeccionForm({...seccionForm,tipoInsumo:e.target.value as CategoriaInsumo})} className={inputCls}>{CATEGORIAS.map((c)=><option key={c}>{c}</option>)}</select></Field>
              <div className="flex gap-2"><button type="button" onClick={()=>setShowSeccionForm(false)} className={btnGhost+" flex-1"}>Cancelar</button><button type="submit" className={btnPrimary+" flex-1"}>Guardar</button></div>
            </form>
          </div>
        </Modal>}

        <div className="rounded-xl border border-border overflow-hidden bg-white shadow-sm">
          <table className="w-full text-xs">
            <thead><tr className="bg-secondary border-b border-border">{["Anaquel","Nivel","Secciones","Tipo","Estado"].map((h)=><th key={h} className="text-left px-4 py-2.5 font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>)}</tr></thead>
            <tbody>{anaqueles.map((a)=>{
              const aNiveles=niveles.filter((n)=>n.anaquelId===a.id);
              return aNiveles.length>0?aNiveles.map((n,ni)=>{const nSecs=secciones.filter((s)=>s.nivelId===n.id);return<tr key={n.id} className="border-b border-border last:border-0 hover:bg-secondary/50">
                {ni===0&&<td rowSpan={aNiveles.length} className="px-4 py-2.5 font-semibold align-top">{a.codigo}<span className="block text-muted-foreground font-normal">{a.ubicacionGeneral}</span></td>}
                <td className="px-4 py-2.5 text-muted-foreground">Piso {n.numero}</td>
                <td className="px-4 py-2.5 text-muted-foreground">{nSecs.filter((s)=>s.activo).length}/{n.capacidadMaxSecciones}</td>
                <td className="px-4 py-2.5">{nSecs.slice(0,2).map((s)=><Badge key={s.id} color="bg-gray-100 text-gray-600">{s.tipoInsumo}</Badge>)}</td>
                <td className="px-4 py-2.5"><Badge color={n.activo?"bg-green-100 text-green-700":"bg-gray-100 text-gray-500"}>{n.activo?"Activo":"Inactivo"}</Badge></td>
              </tr>;}):
              <tr key={a.id} className="border-b border-border last:border-0">
                <td className="px-4 py-2.5 font-semibold">{a.codigo}</td>
                <td colSpan={4} className="px-4 py-2.5 text-muted-foreground/50 italic text-xs">Sin niveles</td>
              </tr>;
            })}</tbody>
          </table>
        </div>
      </div>}

      {subTab==="proyectos"&&<div className="space-y-3">
        {proyectoAsign&&<Modal onClose={()=>setProyectoAsign(null)}>
          <div className="p-6"><h3 className="font-semibold text-sm mb-4">Asignar Espacio — HU-029</h3>
            <div className="space-y-4">
              <Field label="Anaquel"><select value={proyectoAsign.anaquelId} onChange={(e)=>setProyectoAsign({...proyectoAsign,anaquelId:e.target.value,nivelId:""})} className={inputCls}><option value="">— Seleccionar —</option>{anaqueles.filter((a)=>a.activo).map((a)=><option key={a.id} value={a.id}>{a.codigo} – {a.nombre} ({a.ubicacionGeneral})</option>)}</select></Field>
              {proyectoAsign.anaquelId&&<Field label="Nivel/Piso"><select value={proyectoAsign.nivelId} onChange={(e)=>setProyectoAsign({...proyectoAsign,nivelId:e.target.value})} className={inputCls}><option value="">— Seleccionar —</option>{niveles.filter((n)=>n.anaquelId===+proyectoAsign.anaquelId&&n.activo).map((n)=><option key={n.id} value={n.id}>Piso {n.numero}</option>)}</select></Field>}
            </div>
            <div className="flex gap-2 mt-5"><button onClick={()=>setProyectoAsign(null)} className={btnGhost+" flex-1"}>Cancelar</button><button onClick={guardarAsignacion} className={btnPrimary+" flex-1"}>Guardar Asignación</button></div>
          </div>
        </Modal>}
        {proyectos.filter((p)=>p.activo).map((pr)=>{
          const ubicLabel=getNivelLabel(pr.nivelId);
          const tesista=sysUsers.find((u)=>u.id===pr.tesistaId);
          return <div key={pr.id} className="bg-white border border-border rounded-xl p-4 flex items-start justify-between gap-4 shadow-sm">
            <div><p className="font-semibold text-sm">{pr.nombre}</p><p className="text-xs text-muted-foreground mt-0.5">{pr.tesistaNombre} · {tesista&&ROLE_LABELS[tesista.role]}</p>
              {ubicLabel?<div className="flex items-center gap-1.5 mt-2"><MapPin size={11} className="text-primary"/><span className="text-xs text-primary font-medium">{ubicLabel}</span></div>:<span className="text-xs text-muted-foreground/50 italic">Sin espacio asignado</span>}
            </div>
            <button onClick={()=>setProyectoAsign({id:pr.id,anaquelId:pr.anaquelId?.toString()??"",nivelId:pr.nivelId?.toString()??""})} className={btnGhost+" text-xs whitespace-nowrap"}>{ubicLabel?"Reasignar":"Asignar espacio"}</button>
          </div>;
        })}
      </div>}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// HU-025 / HU-026 / HU-028  REPORTES
// ═══════════════════════════════════════════════════════════════════

function ReportesTab({ role, reservas, requisiciones, equipos, insumos, kardex, onBack }: SharedProps & { onBack?: () => void }) {
  const canAccess = role==="tecnico"||role==="coordinador";
  if (!canAccess) return <Restricted msg="Solo Técnico y Coordinador pueden acceder a reportes."/>;

  const [subTab, setSubTab] = useState<"logbook"|"consumo">("logbook");
  const [consumoRange, setConsumoRange] = useState({ desde:"2026-07-01", hasta:TODAY });
  const [consumoData, setConsumoData] = useState<{nombre:string;total:number;unidad:string;stockActual:number}[]|null>(null);

  const incidenciasEquipos = reservas.filter((r)=>r.checkoutEstado==="Con Daños");
  const incidenciasReq = requisiciones.filter((r)=>r.estado==="Incidente");

  const logbookRows: {hora:string;usuario:string;tipo:string;item:string;obs:string}[] = [
    ...incidenciasEquipos.map((r)=>({ hora:`${r.fecha} ${r.horaFin}`, usuario:r.responsable, tipo:"Equipo", item:equipos.find((e)=>e.id===r.equipoId)?.nombre??"-", obs:r.checkoutObservaciones??"" })),
    ...incidenciasReq.map((r)=>({ hora:r.timestamp, usuario:r.solicitanteNombre, tipo:"Material", item:insumos.find((i)=>i.id===r.insumoId)?.nombre??"-", obs:r.informeIncidente??"" })),
  ].sort((a,b)=>b.hora.localeCompare(a.hora));

  const calcularConsumo = () => {
    const egresosPorInsumo: Record<number,number> = {};
    kardex.filter((k)=>k.tipo==="Egreso"&&k.timestamp>=consumoRange.desde&&k.timestamp<=consumoRange.hasta+"|").forEach((k)=>{egresosPorInsumo[k.insumoId]=(egresosPorInsumo[k.insumoId]??0)+k.cantidad;});
    requisiciones.filter((r)=>(r.estado==="Cerrada")&&r.timestamp>=consumoRange.desde&&r.timestamp<=consumoRange.hasta).forEach((r)=>{egresosPorInsumo[r.insumoId]=(egresosPorInsumo[r.insumoId]??0)+r.cantidad;});
    const result=Object.entries(egresosPorInsumo).map(([id,total])=>{const ins=insumos.find((i)=>i.id===+id);return{nombre:ins?.nombre??id,total,unidad:ins?.unidad??"",stockActual:ins?.stock??0};}).sort((a,b)=>b.total-a.total);
    setConsumoData(result);
  };

  const exportar = (formato: "PDF"|"Excel") => {
    const ts=new Date().toLocaleString("es-VE");
    alert(`[Simulación] Exportando reporte como ${formato}\nTimestamp: ${ts}\nRegistros: ${logbookRows.length} incidencias\n\nEn un entorno real esto generaría un archivo descargable.`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <PageHeader title="Reportes y Auditoría" sub="HU-025 / HU-026 / HU-028" onBack={onBack}/>
        <div className="flex gap-1 bg-secondary rounded-lg p-1 border border-border">
          {([["logbook","Novedades — HU-025"],["consumo","Consumo — HU-028"]] as const).map(([id,label])=><button key={id} onClick={()=>setSubTab(id)} className={`px-3 py-1.5 rounded-md text-xs transition-all ${subTab===id?"bg-white text-foreground font-semibold shadow-sm border border-border":"text-muted-foreground hover:text-foreground"}`}>{label}</button>)}
        </div>
      </div>

      {subTab==="logbook"&&<div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">{logbookRows.length} incidencia(s) registrada(s) · Fecha: {TODAY}</p>
          {role==="coordinador"&&<div className="flex gap-2">
            <button onClick={()=>exportar("PDF")} className={`flex items-center gap-1.5 ${btnGhost} text-xs`}><Download size={12}/>PDF — HU-026</button>
            <button onClick={()=>exportar("Excel")} className={`flex items-center gap-1.5 ${btnGhost} text-xs`}><Download size={12}/>Excel — HU-026</button>
          </div>}
        </div>
        {logbookRows.length===0?<div className="flex flex-col items-center py-16 gap-2"><CheckCircle size={28} className="text-green-500"/><p className="text-sm text-muted-foreground">Sin incidencias registradas.</p></div>:
        <div className="rounded-xl border border-border overflow-hidden bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead><tr className="bg-secondary border-b border-border">{["Timestamp","Usuario Responsable","Tipo","Ítem","Observación"].map((h)=><th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>)}</tr></thead>
            <tbody>{logbookRows.map((row,i)=><tr key={i} className="border-b border-border last:border-0 bg-red-50/50 hover:bg-red-50 transition-colors">
              <td className="px-4 py-3 text-xs text-muted-foreground">{row.hora}</td>
              <td className="px-4 py-3 font-medium text-xs">{row.usuario}</td>
              <td className="px-4 py-3"><Badge color={row.tipo==="Equipo"?"bg-orange-100 text-orange-700":"bg-red-100 text-red-700"}>{row.tipo}</Badge></td>
              <td className="px-4 py-3 text-xs">{row.item}</td>
              <td className="px-4 py-3 text-xs text-muted-foreground max-w-[240px] truncate">{row.obs||"Sin observación"}</td>
            </tr>)}</tbody>
          </table>
        </div>}
      </div>}

      {subTab==="consumo"&&<div className="space-y-4">
        <div className="flex items-center gap-3 flex-wrap">
          <Field label="Desde"><input type="date" value={consumoRange.desde} onChange={(e)=>setConsumoRange({...consumoRange,desde:e.target.value})} className={inputCls+" w-auto"}/></Field>
          <Field label="Hasta"><input type="date" value={consumoRange.hasta} onChange={(e)=>setConsumoRange({...consumoRange,hasta:e.target.value})} className={inputCls+" w-auto"}/></Field>
          <div className="pt-5"><button onClick={calcularConsumo} className={btnPrimary}>Calcular Consumo</button></div>
        </div>
        {consumoData!==null&&(consumoData.length===0?<div className="flex flex-col items-center py-16 gap-2"><BarChart3 size={28} className="text-muted-foreground"/><p className="text-sm text-muted-foreground">Sin consumo en el período seleccionado.</p></div>:
        <div className="rounded-xl border border-border overflow-hidden bg-white shadow-sm">
          <div className="px-4 py-3 border-b border-border bg-secondary flex items-center gap-2 text-xs text-muted-foreground"><BarChart3 size={12}/>Consumo del {consumoRange.desde} al {consumoRange.hasta} · Generado: {new Date().toLocaleString("es-VE")}</div>
          <table className="w-full text-sm">
            <thead><tr className="bg-secondary border-b border-border">{["Reactivo / Implemento","Total Consumido","Stock Restante","Estado"].map((h)=><th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>)}</tr></thead>
            <tbody>{consumoData.map((row,i)=>{const critico=row.stockActual<=0;return<tr key={i} className={`border-b border-border last:border-0 transition-colors ${critico?"bg-red-50":"hover:bg-secondary/50"}`}>
              <td className="px-4 py-3 font-medium text-sm">{row.nombre}</td>
              <td className="px-4 py-3 text-sm font-semibold text-primary">{row.total} {row.unidad}</td>
              <td className={`px-4 py-3 text-sm font-semibold ${critico?"text-red-600":"text-foreground"}`}>{row.stockActual} {row.unidad}</td>
              <td className="px-4 py-3"><Badge color={critico?"bg-red-100 text-red-700":"bg-green-100 text-green-700"}>{critico?"Sin stock":"OK"}</Badge></td>
            </tr>;})}
            </tbody>
          </table>
        </div>)}
      </div>}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// HU-017…021  REQUISICIONES
// ═══════════════════════════════════════════════════════════════════

function RequisicionesTab({ role, currentUser, insumos, setInsumos, requisiciones, setRequisiciones, kardex, setKardex, showToast, pushNotif, onBack }: SharedProps & { onBack?: () => void }) {
  const isTec = role==="tecnico";
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ insumoId:"", cantidad:1, tipo:"Planificada" as TipoSolicitud, fechaPlanificada:"" });
  const [rejectModal, setRejectModal] = useState<number|null>(null);
  const [rejectMotivo, setRejectMotivo] = useState("");
  const [recepModal, setRecepModal] = useState<{id:number;estado:string}|null>(null);
  const [devModal, setDevModal] = useState<number|null>(null);
  const [devForm, setDevForm] = useState({ estado:"Óptimo", checklist:{lavado:false,seco:false,esterilizado:false}, informe:"" });
  const [cierre, setCierre] = useState<number|null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.insumoId) { showToast("Selecciona un insumo.","err"); return; }
    const ins=insumos.find((i)=>i.id===+form.insumoId);
    if (!ins) return;
    if (form.cantidad>ins.stock) { showToast(`Stock insuficiente. Disponible: ${ins.stock} ${ins.unidad}.`,"err"); return; }
    const nueva: Requisicion = { id:Date.now(), insumoId:+form.insumoId, cantidad:form.cantidad, tipo:form.tipo, fechaPlanificada:form.fechaPlanificada||undefined, solicitanteId:currentUser.id, solicitanteNombre:currentUser.nombre, estado:"Pendiente", timestamp:new Date().toLocaleString("es-VE") };
    setRequisiciones((p)=>[nueva,...p]);
    if (form.tipo==="Urgente") pushNotif("USR-01",`${currentUser.nombre} realizó una solicitud urgente de ${ins.nombre}.`);
    showToast("Solicitud enviada."); setShowForm(false);
    setForm({insumoId:"",cantidad:1,tipo:"Planificada",fechaPlanificada:""});
  };

  const aprobar = (id:number) => {
    const r=requisiciones.find((r)=>r.id===id); if(!r) return;
    setRequisiciones((p)=>p.map((rv)=>rv.id===id?{...rv,estado:"Aprobada"}:rv));
    setInsumos((p)=>p.map((i)=>i.id===r.insumoId?{...i,stock:i.stock-r.cantidad}:i));
    setKardex((p)=>[{id:Date.now(),insumoId:r.insumoId,tipo:"Egreso",cantidad:r.cantidad,usuarioId:currentUser.id,timestamp:new Date().toLocaleString("es-VE"),motivo:`Requisición #${id}`},...p]);
    showToast("Requisición aprobada. Stock descontado.");
  };

  const rechazar = (id:number) => {
    if (!rejectMotivo.trim()) { showToast("El motivo es obligatorio.","err"); return; }
    setRequisiciones((p)=>p.map((rv)=>rv.id===id?{...rv,estado:"Rechazada",motivoRechazo:rejectMotivo}:rv));
    showToast("Rechazada."); setRejectModal(null); setRejectMotivo("");
  };

  const confirmarRecep = () => {
    if (!recepModal) return;
    setRequisiciones((p)=>p.map((rv)=>rv.id===recepModal.id?{...rv,estado:"Recibida",estadoInicial:recepModal.estado}:rv));
    showToast("Recepción confirmada. Registro inmutable guardado."); setRecepModal(null);
  };

  const doDevolucion = (id:number) => {
    const ok=Object.values(devForm.checklist).every(Boolean);
    if (!ok) { showToast("Debes confirmar todos los ítems de limpieza.","err"); return; }
    setRequisiciones((p)=>p.map((rv)=>rv.id===id?{...rv,estado:"Devuelta - Pendiente",estadoFinal:devForm.estado,checklistDevolucion:devForm.checklist,informeIncidente:devForm.estado==="Dañado/Roto"?devForm.informe:undefined}:rv));
    showToast("Devolución enviada. Pendiente revisión del Técnico."); setDevModal(null);
  };

  const cerrarReq = (id:number, incidente:boolean) => {
    const r=requisiciones.find((rv)=>rv.id===id); if(!r) return;
    if (!incidente) {
      setInsumos((p)=>p.map((i)=>i.id===r.insumoId?{...i,stock:i.stock+r.cantidad}:i));
      setRequisiciones((p)=>p.map((rv)=>rv.id===id?{...rv,estado:"Cerrada"}:rv));
      showToast("Requisición cerrada. Stock restituido.");
    } else {
      setRequisiciones((p)=>p.map((rv)=>rv.id===id?{...rv,estado:"Incidente"}:rv));
      pushNotif(r.solicitanteId,"Tu devolución fue marcada como Incidente. Consulta la coordinación.");
      showToast("Incidente generado.","warn");
    }
    setCierre(null);
  };

  const myReqs = isTec ? requisiciones : requisiciones.filter((r)=>r.solicitanteId===currentUser.id);
  const estadoColor: Record<string,string> = {
    Pendiente:"bg-amber-100 text-amber-700",
    Aprobada:"bg-green-100 text-green-700",
    Rechazada:"bg-red-100 text-red-700",
    Recibida:"bg-blue-100 text-blue-700",
    "Devuelta - Pendiente":"bg-orange-100 text-orange-700",
    Cerrada:"bg-gray-100 text-gray-500",
    Incidente:"bg-red-100 text-red-700",
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <PageHeader title="Requisición de Implementos y Reactivos" sub="HU-017–021" onBack={onBack}/>
        {!isTec&&<button onClick={()=>setShowForm(true)} className={btnPrimary}><span className="flex items-center gap-1.5"><Plus size={12}/>Nueva Solicitud</span></button>}
      </div>

      {showForm&&<Modal onClose={()=>setShowForm(false)}>
        <div className="p-6"><h3 className="font-semibold text-sm mb-4">Solicitar Implemento — HU-017</h3>
          <form onSubmit={submit} className="space-y-4">
            <Field label="Insumo *"><select value={form.insumoId} onChange={(e)=>setForm({...form,insumoId:e.target.value})} required className={inputCls}><option value="">— Seleccionar —</option>{insumos.map((i)=><option key={i.id} value={i.id}>{i.nombre} (Stock: {i.stock} {i.unidad})</option>)}</select></Field>
            <Field label="Cantidad *"><input type="number" min={1} value={form.cantidad} onChange={(e)=>setForm({...form,cantidad:+e.target.value})} required className={inputCls}/></Field>
            <Field label="Tipo *"><select value={form.tipo} onChange={(e)=>setForm({...form,tipo:e.target.value as TipoSolicitud})} className={inputCls}><option>Planificada</option><option>Urgente</option></select></Field>
            {form.tipo==="Planificada"&&<Field label="Fecha planificada"><input type="date" value={form.fechaPlanificada} min={TODAY} onChange={(e)=>setForm({...form,fechaPlanificada:e.target.value})} className={inputCls}/></Field>}
            {form.tipo==="Urgente"&&<div className="flex items-center gap-2 p-3 rounded-lg bg-orange-50 border border-orange-200 text-xs text-orange-700"><Bell size={12}/>Notificación inmediata al Técnico.</div>}
            <div className="flex gap-2"><button type="button" onClick={()=>setShowForm(false)} className={btnGhost+" flex-1"}>Cancelar</button><button type="submit" className={btnPrimary+" flex-1"}>Enviar</button></div>
          </form>
        </div>
      </Modal>}

      {rejectModal!==null&&<Modal onClose={()=>{setRejectModal(null);setRejectMotivo("");}}>
        <div className="p-6"><h3 className="font-semibold text-sm mb-3">Rechazar Requisición — HU-018</h3>
          <Field label="Motivo *"><textarea rows={3} value={rejectMotivo} onChange={(e)=>setRejectMotivo(e.target.value)} className={inputCls+" resize-none"} placeholder="Motivo del rechazo…"/></Field>
          <div className="flex gap-2 mt-4"><button onClick={()=>{setRejectModal(null);setRejectMotivo("");}} className={btnGhost+" flex-1"}>Cancelar</button><button onClick={()=>rechazar(rejectModal!)} className="flex-1 px-4 py-2.5 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition-all">Rechazar</button></div>
        </div>
      </Modal>}

      {recepModal&&<Modal onClose={()=>setRecepModal(null)}>
        <div className="p-6"><h3 className="font-semibold text-sm mb-2">Confirmar Recepción — HU-019</h3><p className="text-xs text-muted-foreground mb-4">Registro inmutable vinculado a tu ID y la hora actual.</p>
          <Field label="Estado inicial *"><select value={recepModal.estado} onChange={(e)=>setRecepModal({...recepModal,estado:e.target.value})} className={inputCls}><option>Óptimo</option><option>Con detalles visuales</option></select></Field>
          <div className="flex gap-2 mt-4"><button onClick={()=>setRecepModal(null)} className={btnGhost+" flex-1"}>Cancelar</button><button onClick={confirmarRecep} className={btnPrimary+" flex-1"}>Acepto Condiciones y Estado</button></div>
        </div>
      </Modal>}

      {devModal!==null&&<Modal onClose={()=>setDevModal(null)}>
        <div className="p-6 space-y-4"><h3 className="font-semibold text-sm">Devolución y Checklist — HU-020</h3>
          <Field label="Estado final *"><select value={devForm.estado} onChange={(e)=>setDevForm({...devForm,estado:e.target.value})} className={inputCls}><option>Óptimo</option><option>Dañado/Roto</option><option>Consumido</option></select></Field>
          {devForm.estado==="Dañado/Roto"&&<Field label="Informe del incidente *"><textarea rows={3} value={devForm.informe} onChange={(e)=>setDevForm({...devForm,informe:e.target.value})} className={inputCls+" resize-none"} placeholder="Describe qué ocurrió…"/></Field>}
          <div>
            <label className="block text-xs font-medium text-muted-foreground uppercase tracking-widest mb-2">Checklist de limpieza *</label>
            {DEV_CHECKLIST.map(({key,label})=><label key={key} className="flex items-center gap-3 cursor-pointer mb-2">
              <div onClick={()=>setDevForm((p)=>({...p,checklist:{...p.checklist,[key]:!p.checklist[key as keyof typeof p.checklist]}}))} className={`w-4 h-4 rounded flex items-center justify-center border transition-all shrink-0 ${devForm.checklist[key as keyof typeof devForm.checklist]?"bg-primary border-primary":"border-border bg-white"}`}>{devForm.checklist[key as keyof typeof devForm.checklist]&&<Check size={10} className="text-white"/>}</div>
              <span className="text-sm">{label}</span>
            </label>)}
          </div>
          <div className="flex gap-2"><button onClick={()=>setDevModal(null)} className={btnGhost+" flex-1"}>Cancelar</button><button onClick={()=>doDevolucion(devModal!)} className={btnPrimary+" flex-1"}>Enviar Devolución</button></div>
        </div>
      </Modal>}

      {cierre!==null&&<Modal onClose={()=>setCierre(null)}>
        <div className="p-6"><h3 className="font-semibold text-sm mb-2">Cierre de Requisición — HU-021</h3><p className="text-xs text-muted-foreground mb-5">Revisa el material devuelto.</p>
          <div className="flex gap-2"><button onClick={()=>cerrarReq(cierre!,false)} className={btnPrimary+" flex-1"}>Cerrar<span className="block text-[10px] opacity-70">Restituye stock</span></button><button onClick={()=>cerrarReq(cierre!,true)} className="flex-1 px-4 py-2.5 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition-all">Incidente<span className="block text-[10px] opacity-70">Alerta coordinación</span></button></div>
        </div>
      </Modal>}

      {isTec&&<div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">{insumos.map((i)=><div key={i.id} className={`bg-white border rounded-lg p-3 shadow-sm ${i.stock<=i.puntoReorden?"border-red-200 bg-red-50":"border-border"}`}><p className="text-[10px] text-muted-foreground truncate">{i.nombre}</p><p className="text-base font-semibold mt-0.5 text-foreground">{i.stock}<span className="text-[10px] font-normal text-muted-foreground ml-1">{i.unidad}</span></p></div>)}</div>}

      <div className="rounded-xl border border-border overflow-hidden bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead><tr className="bg-secondary border-b border-border">{["Insumo","Cant.","Tipo","Solicitante","Estado","Acciones"].map((h)=><th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>)}</tr></thead>
          <tbody>{myReqs.map((r)=>{const ins=insumos.find((i)=>i.id===r.insumoId);return(
            <tr key={r.id} className="border-b border-border last:border-0 hover:bg-secondary/50 transition-colors">
              <td className="px-4 py-3 font-medium text-sm">{ins?.nombre??"-"}</td>
              <td className="px-4 py-3 text-muted-foreground text-sm">{r.cantidad} {ins?.unidad}</td>
              <td className="px-4 py-3"><Badge color={r.tipo==="Urgente"?"bg-orange-100 text-orange-700":"bg-gray-100 text-gray-600"}>{r.tipo}</Badge></td>
              <td className="px-4 py-3 text-muted-foreground text-sm">{r.solicitanteNombre}</td>
              <td className="px-4 py-3"><Badge color={estadoColor[r.estado]??""}>{r.estado}</Badge></td>
              <td className="px-4 py-3"><div className="flex gap-1.5 flex-wrap">
                {isTec&&r.estado==="Pendiente"&&<><button onClick={()=>aprobar(r.id)} className="px-2 py-1 rounded text-xs bg-green-100 text-green-700 hover:bg-green-200 border border-green-200 transition-all">Aprobar</button><button onClick={()=>setRejectModal(r.id)} className="px-2 py-1 rounded text-xs bg-red-100 text-red-600 hover:bg-red-200 border border-red-200 transition-all">Rechazar</button></>}
                {!isTec&&r.estado==="Aprobada"&&r.solicitanteId===currentUser.id&&<button onClick={()=>setRecepModal({id:r.id,estado:"Óptimo"})} className="px-2 py-1 rounded text-xs bg-blue-100 text-blue-700 hover:bg-blue-200 border border-blue-200 transition-all">Confirmar Recepción</button>}
                {!isTec&&r.estado==="Recibida"&&r.solicitanteId===currentUser.id&&<button onClick={()=>{setDevForm({estado:"Óptimo",checklist:{lavado:false,seco:false,esterilizado:false},informe:""});setDevModal(r.id);}} className="px-2 py-1 rounded text-xs bg-orange-100 text-orange-700 hover:bg-orange-200 border border-orange-200 transition-all">Devolver</button>}
                {isTec&&r.estado==="Devuelta - Pendiente"&&<button onClick={()=>setCierre(r.id)} className="px-2 py-1 rounded text-xs bg-green-50 text-primary hover:bg-green-100 border border-green-200 transition-all">Cerrar / Incidente</button>}
              </div></td>
            </tr>
          );})}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// CULTIVOS — TAXONOMÍA (Árbol Evolutivo Completo)
// ═══════════════════════════════════════════════════════════════════

const TAXON_NIVELES: { key: keyof Omit<Taxon,"id"|"especieId"|"activo">; label: string; sub: string; required: boolean }[] = [
  { key:"dominio",      label:"Dominio",      sub:"Ej: Eukaryota",                    required:true  },
  { key:"reino",        label:"Reino",        sub:"Ej: Plantae",                      required:true  },
  { key:"subReino",     label:"Sub-reino",    sub:"Ej: Viridiplantae",                required:false },
  { key:"filaDivision", label:"Filo / División", sub:"Ej: Tracheophyta",              required:true  },
  { key:"clase",        label:"Clase",        sub:"Ej: Magnoliopsida",                required:true  },
  { key:"orden",        label:"Orden",        sub:"Ej: Asterales",                    required:true  },
  { key:"familia",      label:"Familia",      sub:"Ej: Asteraceae",                   required:true  },
  { key:"subFamilia",   label:"Subfamilia",   sub:"Ej: Asteroideae",                  required:false },
  { key:"tribu",        label:"Tribu",        sub:"Ej: Anthemideae",                  required:false },
  { key:"subTribu",     label:"Subtribu",     sub:"Ej: Chrysantheminae",              required:false },
  { key:"genero",       label:"Género",       sub:"Ej: Chrysanthemum",                required:true  },
  { key:"especie",      label:"Especie (nombre completo)", sub:"Ej: Chrysanthemum morifolium", required:true },
];

const NIVEL_COLOR: Record<string,string> = {
  dominio:"bg-violet-100 text-violet-800", reino:"bg-purple-100 text-purple-800",
  subReino:"bg-indigo-100 text-indigo-800", filaDivision:"bg-blue-100 text-blue-800",
  clase:"bg-cyan-100 text-cyan-800", orden:"bg-teal-100 text-teal-800",
  familia:"bg-green-100 text-green-800", subFamilia:"bg-lime-100 text-lime-800",
  tribu:"bg-yellow-100 text-yellow-800", subTribu:"bg-amber-100 text-amber-800",
  genero:"bg-orange-100 text-orange-800", especie:"bg-rose-100 text-rose-800",
};

const NIVEL_INDENT: Record<string,number> = {
  dominio:0, reino:1, subReino:2, filaDivision:2,
  clase:3, orden:4, familia:5, subFamilia:6,
  tribu:7, subTribu:8, genero:9, especie:10,
};

function CultTaxonomiaTab({ role, taxones, setTaxones, especies, showToast, onBack }: SharedProps & { onBack?: () => void }) {
  const canEdit = role === "tecnico" || role === "docente";
  const [showForm, setShowForm] = useState(false);
  const [viewMode, setViewMode] = useState<"arbol"|"tabla">("arbol");
  const [selected, setSelected] = useState<Taxon | null>(null);
  const [form, setForm] = useState<Partial<Omit<Taxon,"id"|"activo">>>({});

  const emptyForm = (): Partial<Omit<Taxon,"id"|"activo">> => ({
    dominio:"Eukaryota", reino:"Plantae", subReino:"Viridiplantae",
    filaDivision:"", clase:"", orden:"", familia:"", subFamilia:"",
    tribu:"", subTribu:"", genero:"", especie:"", especieId:undefined,
  });

  const guardar = () => {
    const missing = TAXON_NIVELES.filter(n => n.required && !form[n.key]?.trim());
    if (missing.length > 0) { showToast(`Faltan campos obligatorios: ${missing.map(m=>m.label).join(", ")}.`,"err"); return; }
    const nuevo: Taxon = {
      id: Math.max(0,...taxones.map(t=>t.id))+1,
      activo: true,
      dominio:form.dominio??""   , reino:form.reino??"",
      subReino:form.subReino??""  , filaDivision:form.filaDivision??"",
      clase:form.clase??""        , orden:form.orden??"",
      familia:form.familia??""    , subFamilia:form.subFamilia??"",
      tribu:form.tribu??""        , subTribu:form.subTribu??"",
      genero:form.genero??""      , especie:form.especie??"",
      especieId:form.especieId,
    };
    setTaxones(p=>[...p,nuevo]);
    showToast(`Clasificación de "${nuevo.especie}" registrada en el árbol taxonómico.`,"ok");
    setShowForm(false); setForm({});
  };

  const activeTaxones = taxones.filter(t=>t.activo);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <PageHeader
          title="Taxonomía"
          sub="Árbol evolutivo completo · Dominio → Reino → Filo → Clase → Orden → Familia → Género → Especie"
          onBack={onBack}
        />
        <div className="flex gap-2">
          <div className="flex gap-1 bg-secondary rounded-lg p-1 border border-border">
            {([["arbol","Árbol"],["tabla","Tabla"]] as const).map(([v,l])=>(
              <button key={v} onClick={()=>setViewMode(v)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${viewMode===v?"bg-white shadow-sm border border-border text-foreground":"text-muted-foreground hover:text-foreground"}`}>{l}</button>
            ))}
          </div>
          {canEdit && (
            <button onClick={()=>{setForm(emptyForm());setShowForm(true);}} className={btnPrimary}>
              <span className="flex items-center gap-1.5"><Plus size={14}/>Nueva Clasificación</span>
            </button>
          )}
        </div>
      </div>

      {/* Leyenda de niveles */}
      <div className="bg-white border border-border rounded-xl p-4 shadow-sm">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">Jerarquía taxonómica</p>
        <div className="flex flex-wrap gap-1.5">
          {TAXON_NIVELES.map(n=>(
            <span key={n.key} className={`px-2 py-0.5 rounded-full text-xs font-medium border ${NIVEL_COLOR[n.key]} border-transparent`}>
              {n.label}{!n.required&&<span className="opacity-50 ml-0.5">*</span>}
            </span>
          ))}
        </div>
        <p className="text-[10px] text-muted-foreground mt-2">* Campos opcionales según la clasificación de la especie</p>
      </div>

      {/* Vista árbol */}
      {viewMode==="arbol" && (
        <div className="space-y-4">
          {activeTaxones.length===0&&(
            <div className="flex flex-col items-center py-16 gap-2">
              <Box size={32} className="text-muted-foreground/30"/>
              <p className="text-sm text-muted-foreground">No hay clasificaciones registradas.</p>
            </div>
          )}
          {activeTaxones.map(t=>{
            const esp = especies.find(e=>e.id===t.especieId);
            const isSelected = selected?.id===t.id;
            return (
              <div key={t.id} className={`bg-white border rounded-xl shadow-sm overflow-hidden transition-all ${isSelected?"border-primary":"border-border"}`}>
                {/* Cabecera */}
                <button onClick={()=>setSelected(isSelected?null:t)}
                  className="w-full flex items-center justify-between gap-4 p-4 text-left hover:bg-secondary/30 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center shrink-0">
                      <Box size={18} className="text-purple-600"/>
                    </div>
                    <div>
                      <p className="font-semibold italic text-sm">{t.especie}</p>
                      <p className="text-xs text-muted-foreground">{t.familia} · {t.orden}</p>
                      {esp && <p className="text-xs text-primary font-mono mt-0.5">{esp.codigoAbrev}-{esp.ecotipo}</p>}
                    </div>
                  </div>
                  <ChevronRight size={14} className={`text-muted-foreground/40 transition-transform ${isSelected?"rotate-90":""}`}/>
                </button>

                {/* Árbol expandido */}
                {isSelected && (
                  <div className="border-t border-border px-4 py-4 bg-secondary/20">
                    <div className="space-y-1">
                      {TAXON_NIVELES.map(n=>{
                        const val = t[n.key as keyof Taxon] as string;
                        if (!val) return null;
                        const indent = NIVEL_INDENT[n.key];
                        return (
                          <div key={n.key} className="flex items-center gap-2" style={{paddingLeft:`${indent*18}px`}}>
                            {indent>0&&<div className="w-3 h-px bg-border shrink-0"/>}
                            <span className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${NIVEL_COLOR[n.key]} border-transparent`}>
                              <span className="opacity-60 mr-1">{n.label}</span>
                              <span className="font-semibold">{val}</span>
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Vista tabla */}
      {viewMode==="tabla" && (
        <div className="rounded-xl border border-border overflow-hidden bg-white shadow-sm overflow-x-auto">
          <table className="w-full text-xs whitespace-nowrap">
            <thead>
              <tr className="bg-secondary border-b border-border">
                {["Especie","Dominio","Reino","Sub-reino","Filo/División","Clase","Orden","Familia","Subfamilia","Tribu","Subtribu","Género","Vinculada"].map(h=>(
                  <th key={h} className="text-left px-3 py-2.5 font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {activeTaxones.map(t=>{
                const esp = especies.find(e=>e.id===t.especieId);
                return (
                  <tr key={t.id} className="border-b border-border last:border-0 hover:bg-secondary/40 transition-colors">
                    <td className="px-3 py-2.5 font-medium italic">{t.especie}</td>
                    <td className="px-3 py-2.5"><span className={`px-2 py-0.5 rounded-full ${NIVEL_COLOR.dominio}`}>{t.dominio}</span></td>
                    <td className="px-3 py-2.5"><span className={`px-2 py-0.5 rounded-full ${NIVEL_COLOR.reino}`}>{t.reino}</span></td>
                    <td className="px-3 py-2.5 text-muted-foreground">{t.subReino||"—"}</td>
                    <td className="px-3 py-2.5"><span className={`px-2 py-0.5 rounded-full ${NIVEL_COLOR.filaDivision}`}>{t.filaDivision}</span></td>
                    <td className="px-3 py-2.5"><span className={`px-2 py-0.5 rounded-full ${NIVEL_COLOR.clase}`}>{t.clase}</span></td>
                    <td className="px-3 py-2.5"><span className={`px-2 py-0.5 rounded-full ${NIVEL_COLOR.orden}`}>{t.orden}</span></td>
                    <td className="px-3 py-2.5 font-semibold">{t.familia}</td>
                    <td className="px-3 py-2.5 text-muted-foreground">{t.subFamilia||"—"}</td>
                    <td className="px-3 py-2.5 text-muted-foreground">{t.tribu||"—"}</td>
                    <td className="px-3 py-2.5 text-muted-foreground">{t.subTribu||"—"}</td>
                    <td className="px-3 py-2.5 italic">{t.genero}</td>
                    <td className="px-3 py-2.5">
                      {esp
                        ? <span className="px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-mono">{esp.codigoAbrev}</span>
                        : <span className="text-muted-foreground">—</span>}
                    </td>
                  </tr>
                );
              })}
              {activeTaxones.length===0&&(
                <tr><td colSpan={13} className="px-4 py-10 text-center text-muted-foreground text-sm">No hay clasificaciones registradas.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal formulario */}
      {showForm && (
        <Modal onClose={()=>setShowForm(false)} wide>
          <div className="p-6 space-y-5 max-h-[85vh] overflow-y-auto">
            <div>
              <h3 className="font-semibold">Registrar Clasificación Taxonómica</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Completa la jerarquía desde Dominio hasta Especie. Los campos con * son obligatorios.</p>
            </div>

            {/* Vinculación con especie */}
            <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
              <Field label="Vincular con especie del catálogo (opcional)">
                <select className={inputCls} value={form.especieId??""} onChange={e=>setForm(p=>({...p,especieId:e.target.value?Number(e.target.value):undefined}))}>
                  <option value="">— Sin vincular todavía —</option>
                  {especies.filter(e=>e.activa).map(e=>(
                    <option key={e.id} value={e.id}>{e.codigoAbrev}-{e.ecotipo} — {e.nombreCientifico}</option>
                  ))}
                </select>
              </Field>
              <p className="text-[10px] text-muted-foreground mt-1.5">Al vincular, la clasificación aparecerá en el catálogo de especies.</p>
            </div>

            {/* Campos por nivel */}
            <div className="space-y-3">
              {TAXON_NIVELES.map(n=>{
                const indent = NIVEL_INDENT[n.key];
                return (
                  <div key={n.key} className="flex items-start gap-3" style={{paddingLeft:`${Math.min(indent,4)*16}px`}}>
                    {indent>0&&<div className="w-3 h-px bg-border mt-5 shrink-0"/>}
                    <div className="flex-1">
                      <Field label={`${n.label}${n.required?" *":""}`}>
                        <input
                          className={inputCls}
                          placeholder={n.sub}
                          value={(form[n.key as keyof typeof form] as string) ?? ""}
                          onChange={e=>setForm(p=>({...p,[n.key]:e.target.value}))}
                        />
                      </Field>
                    </div>
                    <span className={`mt-7 px-2 py-0.5 rounded-full text-[10px] font-medium shrink-0 ${NIVEL_COLOR[n.key]} border border-transparent`}>
                      {n.label}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex gap-3 pt-2 border-t border-border">
              <button onClick={guardar} className={btnPrimary}>Registrar en el Árbol</button>
              <button onClick={()=>setShowForm(false)} className={btnGhost}>Cancelar</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// CULTIVOS — CATÁLOGO DE ESPECIES
// ═══════════════════════════════════════════════════════════════════

function CultEspeciesTab({ role, especies, setEspecies, showToast, onBack }: SharedProps & { onBack?: () => void }) {
  const canEdit = role==="tecnico"||role==="docente";
  const [showForm, setShowForm] = useState(false);
  const [detail, setDetail] = useState<Especie|null>(null);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<Partial<Especie>>({});

  const filtered = especies.filter(e=>e.activa&&(
    e.nombreCientifico.toLowerCase().includes(search.toLowerCase())||
    e.nombreComun.toLowerCase().includes(search.toLowerCase())||
    e.familia.toLowerCase().includes(search.toLowerCase())
  ));
  const catColor: Record<string,string> = {"Ornamental":"bg-pink-100 text-pink-700","Medicinal":"bg-green-100 text-green-700","Alimenticia":"bg-amber-100 text-amber-700","Forestal":"bg-teal-100 text-teal-700"};

  const guardar = () => {
    if (!form.nombreCientifico||!form.familia||!form.nombreComun) { showToast("Nombre científico, familia y nombre común son obligatorios.","err"); return; }
    const partes = form.nombreCientifico.trim().split(" ");
    const nueva: Especie = {
      id: Math.max(0,...especies.map(e=>e.id))+1,
      codigoAbrev: `${partes[0]?.slice(0,1).toUpperCase()??""}-${partes[1]?.slice(0,3).toUpperCase()??"SPP"}`,
      ecotipo: form.ecotipo?.trim().toUpperCase()||"xx",
      nombreCientifico:form.nombreCientifico??"", nombreComun:form.nombreComun??"", familia:form.familia??"",
      tipoPlanta:form.tipoPlanta??"Herbácea", cicloVida:form.cicloVida??"Perenne",
      categoria:form.categoria??"Ornamental", estadoConservacion:form.estadoConservacion??"NE",
      endemica:form.endemica??false, nativa:form.nativa??false,
      distribucionNatural:form.distribucionNatural??"", importancia:form.importancia??"", activa:true,
    };
    setEspecies(p=>[...p,nueva]);
    showToast(`Especie registrada · Código: ${nueva.codigoAbrev}-${nueva.ecotipo}`,"ok");
    setShowForm(false); setForm({});
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <PageHeader title="Catálogo de Especies" sub="Registro taxonómico · Compatible con GBIF / Catalogue of Life" onBack={onBack}/>
        {canEdit&&<button onClick={()=>{setForm({});setShowForm(true);}} className={btnPrimary}><span className="flex items-center gap-1.5"><Plus size={14}/> Nueva Especie</span></button>}
      </div>
      <input className={inputCls} placeholder="Buscar por nombre científico, común o familia…" value={search} onChange={e=>setSearch(e.target.value)}/>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map(esp=>(
          <div key={esp.id} className="bg-white border border-border rounded-xl p-5 flex flex-col gap-3 shadow-sm hover:shadow-md transition-shadow cursor-pointer" onClick={()=>setDetail(esp)}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-mono text-xs text-primary font-semibold">{esp.codigoAbrev}{esp.ecotipo!=="xx"?`-${esp.ecotipo}`:""}</p>
                <p className="font-semibold italic text-sm mt-0.5">{esp.nombreCientifico}</p>
                <p className="text-xs text-muted-foreground">{esp.nombreComun}</p>
              </div>
              <Badge color={catColor[esp.categoria]??"bg-gray-100 text-gray-600"}>{esp.categoria}</Badge>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <span className="px-2 py-0.5 rounded-full bg-secondary text-muted-foreground text-xs">{esp.familia}</span>
              {esp.endemica&&<span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-xs">Endémica</span>}
              {esp.nativa&&<span className="px-2 py-0.5 rounded-full bg-green-50 text-green-700 text-xs">Nativa</span>}
              <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs">IUCN: {esp.estadoConservacion}</span>
            </div>
            <p className="text-xs text-muted-foreground line-clamp-2">{esp.importancia}</p>
          </div>
        ))}
        {filtered.length===0&&<div className="col-span-full flex flex-col items-center py-16 gap-2"><FlaskConical size={32} className="text-muted-foreground/30"/><p className="text-sm text-muted-foreground">No se encontraron especies.</p></div>}
      </div>

      {detail&&(
        <Modal onClose={()=>setDetail(null)} wide>
          <div className="p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center"><FlaskConical size={20} className="text-emerald-600"/></div>
              <div><p className="font-mono text-xs text-primary font-semibold">{detail.codigoAbrev}{detail.ecotipo!=="xx"?`-${detail.ecotipo}`:""}</p><h3 className="font-semibold italic">{detail.nombreCientifico}</h3></div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[["Nombre común",detail.nombreComun],["Familia",detail.familia],["Ecotipo",detail.ecotipo==="xx"?"No definido":detail.ecotipo],["Tipo de planta",detail.tipoPlanta],["Ciclo de vida",detail.cicloVida],["Categoría",detail.categoria],["Estado IUCN",detail.estadoConservacion],["Endémica",detail.endemica?"Sí":"No"],["Nativa",detail.nativa?"Sí":"No"]].map(([k,v])=>(
                <div key={k}><p className="text-xs text-muted-foreground uppercase tracking-wider">{k}</p><p className="font-medium">{v}</p></div>
              ))}
            </div>
            <div><p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Distribución natural</p><p className="text-sm">{detail.distribucionNatural||"—"}</p></div>
            <div><p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Importancia</p><p className="text-sm">{detail.importancia||"—"}</p></div>
          </div>
        </Modal>
      )}

      {showForm&&(
        <Modal onClose={()=>setShowForm(false)} wide>
          <div className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
            <h3 className="font-semibold">Registro de Nueva Especie</h3>
            <p className="text-xs text-muted-foreground">El código se genera automáticamente desde el nombre científico.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Nombre científico *"><input className={inputCls} placeholder="Ej: Clinopodium nubigenum" value={form.nombreCientifico??""} onChange={e=>setForm(p=>({...p,nombreCientifico:e.target.value}))}/></Field>
              <Field label="Nombre común *"><input className={inputCls} placeholder="Ej: Sunfo" value={form.nombreComun??""} onChange={e=>setForm(p=>({...p,nombreComun:e.target.value}))}/></Field>
              <Field label="Familia *"><input className={inputCls} placeholder="Ej: Lamiaceae" value={form.familia??""} onChange={e=>setForm(p=>({...p,familia:e.target.value}))}/></Field>
              <Field label="Ecotipo (3 letras o xx)"><input className={inputCls} placeholder="PAR, COS, xx" maxLength={5} value={form.ecotipo??""} onChange={e=>setForm(p=>({...p,ecotipo:e.target.value.toUpperCase()}))}/></Field>
              <Field label="Tipo de planta"><select className={inputCls} value={form.tipoPlanta??""} onChange={e=>setForm(p=>({...p,tipoPlanta:e.target.value}))}>{["Herbácea","Arbustiva","Arbórea","Liana","Epífita","Otro"].map(t=><option key={t}>{t}</option>)}</select></Field>
              <Field label="Categoría"><select className={inputCls} value={form.categoria??""} onChange={e=>setForm(p=>({...p,categoria:e.target.value}))}>{["Ornamental","Medicinal","Alimenticia","Forestal","Otro"].map(t=><option key={t}>{t}</option>)}</select></Field>
              <Field label="Estado IUCN"><select className={inputCls} value={form.estadoConservacion??""} onChange={e=>setForm(p=>({...p,estadoConservacion:e.target.value}))}>{["NE","LC","NT","VU","EN","CR"].map(t=><option key={t}>{t}</option>)}</select></Field>
              <Field label="Ciclo de vida"><select className={inputCls} value={form.cicloVida??""} onChange={e=>setForm(p=>({...p,cicloVida:e.target.value}))}>{["Anual","Bianual","Perenne"].map(t=><option key={t}>{t}</option>)}</select></Field>
              <div className="flex gap-4 items-center col-span-2">
                {([["endemica","Endémica"],["nativa","Nativa"]] as [string,string][]).map(([k,l])=>(
                  <label key={k} className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked={(form as Record<string,boolean>)[k]??false} onChange={e=>setForm(p=>({...p,[k]:e.target.checked}))} className="rounded"/>{l}</label>
                ))}
              </div>
              <Field label="Distribución natural"><input className={inputCls} placeholder="Páramos andinos de Ecuador…" value={form.distribucionNatural??""} onChange={e=>setForm(p=>({...p,distribucionNatural:e.target.value}))}/></Field>
              <Field label="Importancia"><input className={inputCls} placeholder="Uso medicinal, ornamental…" value={form.importancia??""} onChange={e=>setForm(p=>({...p,importancia:e.target.value}))}/></Field>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={guardar} className={btnPrimary}>Registrar Especie</button>
              <button onClick={()=>setShowForm(false)} className={btnGhost}>Cancelar</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// CULTIVOS — PLANTAS MADRE
// ═══════════════════════════════════════════════════════════════════

function CultPlantasMadreTab({ role, especies, plantasMadre, setPlantasMadre, sysUsers, showToast, onBack }: SharedProps & { onBack?: () => void }) {
  const canEdit = role==="tecnico"||role==="docente";
  const [showForm, setShowForm] = useState(false);
  const [filterEsp, setFilterEsp] = useState<number|"all">("all");
  const [form, setForm] = useState<Partial<PlantaMadre>>({});

  const active = plantasMadre.filter(p=>p.activa&&(filterEsp==="all"||p.especieId===filterEsp));

  const guardar = () => {
    if (!form.especieId||!form.procedencia||!form.responsableId) { showToast("Especie, procedencia y responsable son obligatorios.","err"); return; }
    const sibling = plantasMadre.filter(p=>p.especieId===form.especieId).length;
    const nueva: PlantaMadre = {
      id: Math.max(0,...plantasMadre.map(p=>p.id))+1,
      especieId:form.especieId!, codigo:`PM${sibling+1}`,
      procedencia:form.procedencia??"", caracteristicasElite:form.caracteristicasElite??"",
      fechaIntroduccion:form.fechaIntroduccion??TODAY,
      tipoExplante:(form.tipoExplante as TipoExplante)??"Meristemo",
      responsableId:form.responsableId??"", ubicacionInvernadero:form.ubicacionInvernadero??"", activa:true,
    };
    setPlantasMadre(p=>[...p,nueva]);
    showToast(`Planta Madre ${nueva.codigo} registrada.`,"ok");
    setShowForm(false); setForm({});
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <PageHeader title="Plantas Madre" sub="Especímenes élite — punto cero de la trazabilidad (HU-042)" onBack={onBack}/>
        {canEdit&&<button onClick={()=>{setForm({});setShowForm(true);}} className={btnPrimary}><span className="flex items-center gap-1.5"><Plus size={14}/> Registrar Planta Madre</span></button>}
      </div>
      <div className="flex gap-2 flex-wrap">
        <button onClick={()=>setFilterEsp("all")} className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${filterEsp==="all"?"bg-primary text-white border-primary":"border-border text-muted-foreground hover:text-foreground"}`}>Todas</button>
        {especies.filter(e=>e.activa).map(e=>(
          <button key={e.id} onClick={()=>setFilterEsp(e.id)} className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${filterEsp===e.id?"bg-primary text-white border-primary":"border-border text-muted-foreground hover:text-foreground"}`}>{e.codigoAbrev} · {e.nombreComun}</button>
        ))}
      </div>
      <div className="space-y-3">
        {active.map(pm=>{
          const esp = especies.find(e=>e.id===pm.especieId);
          const resp = sysUsers.find(u=>u.id===pm.responsableId);
          return (
            <div key={pm.id} className="bg-white border border-border rounded-xl p-5 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center shrink-0"><Layers size={18} className="text-teal-600"/></div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-primary">{pm.codigo}</span>
                      <span className="text-xs text-muted-foreground italic">· {esp?.nombreCientifico}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{pm.procedencia}</p>
                  </div>
                </div>
                <Badge color="bg-teal-50 text-teal-700">{pm.tipoExplante}</Badge>
              </div>
              <div className="mt-3 grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                {[["Características élite",pm.caracteristicasElite||"—"],["Introducción",pm.fechaIntroduccion],["Invernadero",pm.ubicacionInvernadero||"—"],["Responsable",resp?.nombre??pm.responsableId],["Código completo",`${esp?.codigoAbrev}-${esp?.ecotipo}-${pm.codigo}`]].map(([k,v])=>(
                  <div key={k}><p className="text-muted-foreground uppercase tracking-wider">{k}</p><p className={`font-medium mt-0.5 ${k==="Código completo"?"font-mono text-primary":""}`}>{v}</p></div>
                ))}
              </div>
            </div>
          );
        })}
        {active.length===0&&<div className="flex flex-col items-center py-16 gap-2"><Layers size={32} className="text-muted-foreground/30"/><p className="text-sm text-muted-foreground">No hay plantas madre registradas.</p></div>}
      </div>
      {showForm&&(
        <Modal onClose={()=>setShowForm(false)} wide>
          <div className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
            <h3 className="font-semibold">Registrar Planta Madre</h3>
            <p className="text-xs text-muted-foreground">El código PM1, PM2… se genera automáticamente por especie.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Especie *"><select className={inputCls} value={form.especieId??""} onChange={e=>setForm(p=>({...p,especieId:Number(e.target.value)}))}>
                <option value="">Seleccionar especie…</option>
                {especies.filter(e=>e.activa).map(e=><option key={e.id} value={e.id}>{e.codigoAbrev} — {e.nombreCientifico}</option>)}
              </select></Field>
              <Field label="Tipo de explante"><select className={inputCls} value={form.tipoExplante??""} onChange={e=>setForm(p=>({...p,tipoExplante:e.target.value as TipoExplante}))}>
                {(["Meristemo","Hoja","Tallo","Semilla","Raíz","Segmento nodal"] as TipoExplante[]).map(t=><option key={t}>{t}</option>)}
              </select></Field>
              <Field label="Procedencia / Origen *"><input className={inputCls} placeholder="Ej: Páramo El Ángel — Carchi" value={form.procedencia??""} onChange={e=>setForm(p=>({...p,procedencia:e.target.value}))}/></Field>
              <Field label="Ubicación en invernadero"><input className={inputCls} placeholder="Ej: Maceta B3" value={form.ubicacionInvernadero??""} onChange={e=>setForm(p=>({...p,ubicacionInvernadero:e.target.value}))}/></Field>
              <Field label="Fecha de introducción"><input type="date" className={inputCls} value={form.fechaIntroduccion??TODAY} onChange={e=>setForm(p=>({...p,fechaIntroduccion:e.target.value}))}/></Field>
              <Field label="Responsable *"><select className={inputCls} value={form.responsableId??""} onChange={e=>setForm(p=>({...p,responsableId:e.target.value}))}>
                <option value="">Seleccionar…</option>
                {sysUsers.filter(u=>u.role==="tecnico"||u.role==="docente").map(u=><option key={u.id} value={u.id}>{u.nombre}</option>)}
              </select></Field>
              <div className="sm:col-span-2"><Field label="Características élite"><input className={inputCls} placeholder="Flores grandes, resistente a plagas, alta productividad…" value={form.caracteristicasElite??""} onChange={e=>setForm(p=>({...p,caracteristicasElite:e.target.value}))}/></Field></div>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={guardar} className={btnPrimary}>Registrar</button>
              <button onClick={()=>setShowForm(false)} className={btnGhost}>Cancelar</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// CULTIVOS — LOTES Y FRASCOS (HU-043)
// ═══════════════════════════════════════════════════════════════════

function CultLotesTab({ role, currentUser, especies, plantasMadre, mediosCultivo, setMediosCultivo, lotes, setLotes, unidades, setUnidades, showToast, onBack }: SharedProps & { onBack?: () => void }) {
  const canCreate = role==="tecnico"||role==="tesista"||role==="docente";
  const [showLoteForm, setShowLoteForm] = useState(false);
  const [showMedioForm, setShowMedioForm] = useState(false);
  const [selectedLote, setSelectedLote] = useState<LoteSiembra|null>(null);
  const [form, setForm] = useState<Partial<LoteSiembra>>({});
  const [medioForm, setMedioForm] = useState<Partial<MedioCultivo>>({});

  const uColor: Record<EstadoUnidad,string> = {"Saludable":"border-green-200 bg-green-50","Contaminada":"border-amber-200 bg-amber-50","Descartada":"border-red-200 bg-red-50","Aclimatando":"border-blue-200 bg-blue-50"};
  const uBadge: Record<EstadoUnidad,string> = {"Saludable":"bg-green-100 text-green-700","Contaminada":"bg-amber-100 text-amber-700","Descartada":"bg-red-100 text-red-600","Aclimatando":"bg-blue-100 text-blue-700"};

  const crearLote = () => {
    if (!form.especieId||!form.plantaMadreId||!form.medioCultivoId||!form.totalUnidades||form.totalUnidades<1) { showToast("Completa todos los campos obligatorios.","err"); return; }
    const esp = especies.find(e=>e.id===form.especieId);
    const loteNum = lotes.filter(l=>l.especieId===form.especieId).length+1;
    const loteCode = `${esp?.codigoAbrev}-${esp?.ecotipo}-L${String(loteNum).padStart(2,"0")}`;
    const fechaSiembra = form.fechaSiembra??TODAY;
    const ds = fechaSiembra.replace(/-/g,"");
    const fechaTag = ds.slice(6)+ds.slice(4,6)+ds.slice(0,4);
    const nuevoLote: LoteSiembra = {
      id:Math.max(0,...lotes.map(l=>l.id))+1, codigo:loteCode,
      especieId:form.especieId!, plantaMadreId:form.plantaMadreId!,
      medioCultivoId:form.medioCultivoId!, faseDesarrollo:(form.faseDesarrollo as FaseCultivo)??"Introducción",
      tipoProyecto:(form.tipoProyecto as TipoProyectoCultivo)??"tesis",
      fechaSiembra, totalUnidades:form.totalUnidades!, responsableId:currentUser.id,
      anaquelCodigo:form.anaquelCodigo??"Sin asignar", activo:true,
    };
    const maxId = Math.max(0,...unidades.map(u=>u.id));
    const nuevas: UnidadFrasco[] = Array.from({length:form.totalUnidades!},(_,i)=>({
      id:maxId+i+1, loteId:nuevoLote.id,
      codigoUnidad:`${loteCode}-R0-U${String(i+1).padStart(4,"0")}-${fechaTag}`,
      numeroResiembra:0, estado:"Saludable" as EstadoUnidad, pendienteValidacion:false, activo:true,
    }));
    setLotes(p=>[...p,nuevoLote]); setUnidades(p=>[...p,...nuevas]);
    showToast(`Lote ${loteCode} creado · ${form.totalUnidades} frascos generados.`,"ok");
    setShowLoteForm(false); setForm({});
  };

  const crearMedio = () => {
    if (!medioForm.codigo||!medioForm.nombre) { showToast("Código y nombre son obligatorios.","err"); return; }
    const nuevo: MedioCultivo = {
      id:Math.max(0,...mediosCultivo.map(m=>m.id))+1,
      codigo:medioForm.codigo!, nombre:medioForm.nombre!, componentes:medioForm.componentes??"",
      estado:(role==="tecnico"?"validado":"experimental") as EstadoMedio,
      propietarioId:role!=="tecnico"?currentUser.id:undefined,
      registradoPor:currentUser.nombre, fechaRegistro:TODAY,
    };
    setMediosCultivo(p=>[...p,nuevo]);
    showToast(`Medio ${nuevo.codigo} registrado como ${nuevo.estado}.`,"ok");
    setShowMedioForm(false); setMedioForm({});
  };

  const loteUs = selectedLote ? unidades.filter(u=>u.loteId===selectedLote.id&&u.activo) : [];
  const sanos = loteUs.filter(u=>u.estado==="Saludable"||u.estado==="Aclimatando").length;
  const eficiencia = loteUs.length>0 ? Math.round((sanos/loteUs.length)*100) : 0;

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <PageHeader title="Lotes y Frascos" sub="Siembras activas · Estado individual de cada unidad (HU-043)" onBack={onBack}/>
        <div className="flex gap-2">
          {canCreate&&<button onClick={()=>setShowMedioForm(true)} className={btnGhost}><span className="flex items-center gap-1.5"><Beaker size={14}/> Nuevo Medio</span></button>}
          {canCreate&&<button onClick={()=>{setForm({});setShowLoteForm(true);}} className={btnPrimary}><span className="flex items-center gap-1.5"><Plus size={14}/> Nuevo Lote</span></button>}
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-1 space-y-3">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Lotes de siembra</p>
          {lotes.filter(l=>l.activo).map(l=>{
            const esp=especies.find(e=>e.id===l.especieId);
            const us=unidades.filter(u=>u.loteId===l.id&&u.activo);
            const pct=us.length>0?Math.round((us.filter(u=>u.estado==="Saludable"||u.estado==="Aclimatando").length/us.length)*100):0;
            const isSel=selectedLote?.id===l.id;
            return(
              <button key={l.id} onClick={()=>setSelectedLote(l)} className={`w-full text-left p-4 rounded-xl border transition-all ${isSel?"border-primary bg-primary/5 shadow-sm":"border-border bg-white hover:shadow-sm"}`}>
                <div className="flex items-center justify-between gap-2">
                  <p className="font-mono text-xs font-bold text-primary">{l.codigo}</p>
                  <Badge color={l.tipoProyecto==="tesis"?"bg-green-100 text-green-700":"bg-blue-100 text-blue-700"}>{l.tipoProyecto==="tesis"?"Tesis":"Investigación"}</Badge>
                </div>
                <p className="text-xs text-muted-foreground italic mt-0.5">{esp?.nombreCientifico}</p>
                <p className="text-xs text-muted-foreground">{l.faseDesarrollo} · {l.fechaSiembra}</p>
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex-1 bg-border rounded-full h-1.5"><div className="h-1.5 rounded-full bg-primary" style={{width:`${pct}%`}}/></div>
                  <span className="text-xs font-medium">{pct}%</span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">{us.filter(u=>u.estado==="Saludable").length}/{us.length} saludables</p>
              </button>
            );
          })}
          {lotes.filter(l=>l.activo).length===0&&<p className="text-sm text-muted-foreground text-center py-8">Sin lotes. Crea el primero.</p>}
        </div>
        <div className="lg:col-span-2">
          {selectedLote?(
            <div className="space-y-4">
              <div className="bg-white border border-border rounded-xl p-5 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-sm font-bold text-primary">{selectedLote.codigo}</p>
                    <p className="text-xs text-muted-foreground">{especies.find(e=>e.id===selectedLote.especieId)?.nombreCientifico} · {selectedLote.faseDesarrollo}</p>
                    <p className="text-xs text-muted-foreground">Siembra: {selectedLote.fechaSiembra} · {selectedLote.anaquelCodigo}</p>
                  </div>
                  <div className="text-right"><p className="text-2xl font-bold text-foreground">{eficiencia}%</p><p className="text-xs text-muted-foreground">Eficiencia</p></div>
                </div>
              </div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Frascos ({loteUs.length})</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                {loteUs.map(u=>(
                  <div key={u.id} className={`p-3 rounded-lg border text-center ${uColor[u.estado]}`}>
                    <p className="font-mono text-[10px] text-muted-foreground">{`U${u.codigoUnidad.match(/U(\d+)/)?.[1]??u.id}`}</p>
                    <Badge color={uBadge[u.estado]}>{u.estado}</Badge>
                    {u.pendienteValidacion&&<p className="text-[9px] text-amber-600 font-medium mt-1">⚠ Pendiente</p>}
                  </div>
                ))}
              </div>
            </div>
          ):(
            <div className="flex flex-col items-center justify-center h-64 gap-3 text-muted-foreground">
              <Beaker size={36} className="opacity-20"/>
              <p className="text-sm">Selecciona un lote para ver sus frascos.</p>
            </div>
          )}
        </div>
      </div>
      {showLoteForm&&(
        <Modal onClose={()=>setShowLoteForm(false)} wide>
          <div className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
            <h3 className="font-semibold">Nuevo Lote de Siembra</h3>
            <p className="text-xs text-muted-foreground">El código del lote y los códigos de cada frasco se generan automáticamente.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Especie *"><select className={inputCls} value={form.especieId??""} onChange={e=>setForm(p=>({...p,especieId:Number(e.target.value),plantaMadreId:undefined}))}>
                <option value="">Seleccionar…</option>
                {especies.filter(e=>e.activa).map(e=><option key={e.id} value={e.id}>{e.codigoAbrev} — {e.nombreCientifico}</option>)}
              </select></Field>
              <Field label="Planta Madre *"><select className={inputCls} value={form.plantaMadreId??""} onChange={e=>setForm(p=>({...p,plantaMadreId:Number(e.target.value)}))}>
                <option value="">Seleccionar…</option>
                {plantasMadre.filter(pm=>pm.especieId===form.especieId&&pm.activa).map(pm=><option key={pm.id} value={pm.id}>{pm.codigo} — {pm.procedencia.slice(0,28)}</option>)}
              </select></Field>
              <Field label="Medio de cultivo *"><select className={inputCls} value={form.medioCultivoId??""} onChange={e=>setForm(p=>({...p,medioCultivoId:Number(e.target.value)}))}>
                <option value="">Seleccionar…</option>
                {mediosCultivo.map(m=><option key={m.id} value={m.id}>{m.codigo} — {m.nombre}{m.estado==="experimental"?" (Exp.)":""}</option>)}
              </select></Field>
              <Field label="Fase de desarrollo"><select className={inputCls} value={form.faseDesarrollo??""} onChange={e=>setForm(p=>({...p,faseDesarrollo:e.target.value as FaseCultivo}))}>
                {(["Introducción","Multiplicación","Enraizamiento","Aclimatación","Conservación"] as FaseCultivo[]).map(f=><option key={f}>{f}</option>)}
              </select></Field>
              <Field label="Tipo de proyecto"><select className={inputCls} value={form.tipoProyecto??""} onChange={e=>setForm(p=>({...p,tipoProyecto:e.target.value as TipoProyectoCultivo}))}>
                <option value="tesis">🟢 Carpeta Verde — Tesis</option>
                <option value="investigacion">🔵 Carpeta Azul — Investigación</option>
              </select></Field>
              <Field label="Nº de frascos *"><input type="number" min="1" max="200" className={inputCls} placeholder="Ej: 20" value={form.totalUnidades??""} onChange={e=>setForm(p=>({...p,totalUnidades:Number(e.target.value)}))}/></Field>
              <Field label="Fecha de siembra"><input type="date" className={inputCls} value={form.fechaSiembra??TODAY} onChange={e=>setForm(p=>({...p,fechaSiembra:e.target.value}))}/></Field>
              <Field label="Anaquel asignado"><input className={inputCls} placeholder="Ej: CC-L · Piso 2" value={form.anaquelCodigo??""} onChange={e=>setForm(p=>({...p,anaquelCodigo:e.target.value}))}/></Field>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={crearLote} className={btnPrimary}>Crear Lote y Generar Frascos</button>
              <button onClick={()=>setShowLoteForm(false)} className={btnGhost}>Cancelar</button>
            </div>
          </div>
        </Modal>
      )}
      {showMedioForm&&(
        <Modal onClose={()=>setShowMedioForm(false)}>
          <div className="p-6 space-y-4">
            <h3 className="font-semibold">Registrar Medio de Cultivo</h3>
            <Field label="Código *"><input className={inputCls} placeholder="Ej: MS5, EXP-BAP3" value={medioForm.codigo??""} onChange={e=>setMedioForm(p=>({...p,codigo:e.target.value}))}/></Field>
            <Field label="Nombre *"><input className={inputCls} placeholder="Ej: MS Modificado Multiplicación" value={medioForm.nombre??""} onChange={e=>setMedioForm(p=>({...p,nombre:e.target.value}))}/></Field>
            <Field label="Componentes"><textarea className={`${inputCls} resize-none`} rows={3} placeholder="Sales MS 4.4 g/L, BAP 1 mg/L…" value={medioForm.componentes??""} onChange={e=>setMedioForm(p=>({...p,componentes:e.target.value}))}/></Field>
            <p className="text-xs text-muted-foreground">{role==="tecnico"?"Se registrará como validado (Catálogo Maestro).":"Se registrará como experimental, asociado a tu proyecto."}</p>
            <div className="flex gap-3">
              <button onClick={crearMedio} className={btnPrimary}>Guardar Medio</button>
              <button onClick={()=>setShowMedioForm(false)} className={btnGhost}>Cancelar</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// CULTIVOS — CONTROL Y SEGUIMIENTO (HU-041)
// ═══════════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════════════
// CULTIVOS — MAPA DE ANAQUELES
// ═══════════════════════════════════════════════════════════════════

const FASE_COLOR: Record<FaseCultivo, string> = {
  "Introducción":"bg-blue-100 text-blue-700 border-blue-200",
  "Multiplicación":"bg-green-100 text-green-700 border-green-200",
  "Enraizamiento":"bg-teal-100 text-teal-700 border-teal-200",
  "Aclimatación":"bg-amber-100 text-amber-700 border-amber-200",
  "Conservación":"bg-violet-100 text-violet-700 border-violet-200",
};

// Mapa físico: 2 racks × 4 pisos = 8 posiciones principales; CC-L tiene 4 pisos adicionales
const RACK_MAP = [
  { rack: "CC-L", nombre: "Cuarto de Crecimiento", pisos: [4,3,2,1] },
  { rack: "B1",   nombre: "Bodega 1",               pisos: [2,1] },
];

function CultMapaTab({ especies, lotes, unidades, onBack }: SharedProps & { onBack?: () => void }) {
  const [hoveredLote, setHoveredLote] = useState<LoteSiembra|null>(null);

  // Group lotes by anaquel code prefix
  const lotesBySlot = (rack: string, piso: number): LoteSiembra[] => {
    const key = `${rack} · Piso ${piso}`;
    return lotes.filter(l => l.activo && l.anaquelCodigo.includes(key));
  };

  // Also catch partial matches (lotes with custom text)
  const lotesByRack = (rack: string): LoteSiembra[] =>
    lotes.filter(l => l.activo && l.anaquelCodigo.startsWith(rack));

  const unassigned = lotes.filter(l => l.activo && !RACK_MAP.some(r => l.anaquelCodigo.startsWith(r.rack)));

  const LoteChip = ({ lote }: { lote: LoteSiembra }) => {
    const esp = especies.find(e => e.id === lote.especieId);
    const us = unidades.filter(u => u.loteId === lote.id && u.activo);
    const pct = us.length > 0 ? Math.round((us.filter(u => u.estado === "Saludable" || u.estado === "Aclimatando").length / us.length) * 100) : 0;
    return (
      <div
        onMouseEnter={() => setHoveredLote(lote)}
        onMouseLeave={() => setHoveredLote(null)}
        className={`relative px-2 py-1.5 rounded-lg border text-[10px] cursor-pointer transition-all hover:shadow-sm ${FASE_COLOR[lote.faseDesarrollo]}`}
      >
        <p className="font-mono font-bold leading-tight">{lote.codigo}</p>
        <p className="italic opacity-80 leading-tight">{esp?.nombreComun}</p>
        <div className="mt-1 flex items-center gap-1">
          <div className="flex-1 bg-white/60 rounded-full h-1">
            <div className="h-1 rounded-full bg-current opacity-70" style={{ width: `${pct}%` }}/>
          </div>
          <span className="font-semibold">{pct}%</span>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Mapa de Anaqueles" sub="Cuarto de Crecimiento · Visualización de lotes por estante y nivel" onBack={onBack}/>

      {/* Legend */}
      <div className="flex flex-wrap gap-2">
        <p className="text-xs text-muted-foreground self-center mr-2 font-medium">Fases:</p>
        {(Object.entries(FASE_COLOR) as [FaseCultivo, string][]).map(([f, cls]) => (
          <span key={f} className={`px-2 py-0.5 rounded-full border text-xs font-medium ${cls}`}>{f}</span>
        ))}
      </div>

      {/* Rack maps */}
      <div className="space-y-6">
        {RACK_MAP.map(({ rack, nombre, pisos }) => {
          const rackLotes = lotesByRack(rack);
          return (
            <div key={rack} className="bg-white border border-border rounded-xl overflow-hidden shadow-sm">
              <div className="px-5 py-3 bg-secondary border-b border-border flex items-center gap-2">
                <MapPin size={14} className="text-primary"/>
                <span className="font-semibold text-sm">{rack} — {nombre}</span>
                <span className="text-xs text-muted-foreground">· {rackLotes.length} lote(s) asignado(s)</span>
              </div>
              <div className="p-4 space-y-2">
                {pisos.map(piso => {
                  const pisoLotes = lotesBySlot(rack, piso);
                  const isEmpty = pisoLotes.length === 0;
                  return (
                    <div key={piso} className="flex gap-3 items-stretch">
                      {/* Piso label */}
                      <div className="w-20 shrink-0 flex items-center justify-center bg-secondary rounded-lg border border-border">
                        <div className="text-center">
                          <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Piso</p>
                          <p className="text-lg font-bold text-foreground leading-none">{piso}</p>
                        </div>
                      </div>
                      {/* Lotes in this slot */}
                      <div className={`flex-1 min-h-[60px] rounded-lg border-2 border-dashed p-2 flex flex-wrap gap-2 items-start content-start ${isEmpty ? "border-border bg-secondary/50" : "border-primary/20 bg-primary/5"}`}>
                        {isEmpty ? (
                          <p className="text-xs text-muted-foreground self-center w-full text-center">Nivel disponible</p>
                        ) : (
                          pisoLotes.map(l => <LoteChip key={l.id} lote={l}/>)
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Unassigned lotes */}
        {unassigned.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle size={14} className="text-amber-600"/>
              <p className="text-sm font-semibold text-amber-800">Lotes sin anaquel asignado ({unassigned.length})</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {unassigned.map(l => <LoteChip key={l.id} lote={l}/>)}
            </div>
          </div>
        )}
      </div>

      {/* Hover tooltip panel */}
      {hoveredLote && (() => {
        const esp = especies.find(e => e.id === hoveredLote.especieId);
        const us = unidades.filter(u => u.loteId === hoveredLote.id && u.activo);
        const sanos = us.filter(u => u.estado === "Saludable" || u.estado === "Aclimatando").length;
        const contam = us.filter(u => u.estado === "Contaminada").length;
        return (
          <div className="fixed bottom-6 right-6 bg-white border border-border rounded-xl shadow-xl p-4 z-30 w-72">
            <p className="font-mono text-xs text-primary font-bold">{hoveredLote.codigo}</p>
            <p className="italic text-sm text-muted-foreground">{esp?.nombreCientifico}</p>
            <div className="mt-2 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="bg-green-50 rounded-lg p-2"><p className="font-bold text-green-700">{sanos}</p><p className="text-muted-foreground">Saludables</p></div>
              <div className="bg-amber-50 rounded-lg p-2"><p className="font-bold text-amber-700">{contam}</p><p className="text-muted-foreground">Contam.</p></div>
              <div className="bg-secondary rounded-lg p-2"><p className="font-bold text-foreground">{us.length}</p><p className="text-muted-foreground">Total</p></div>
            </div>
            <div className="mt-2 flex items-center gap-1 text-xs">
              <span className={`px-2 py-0.5 rounded-full border font-medium ${FASE_COLOR[hoveredLote.faseDesarrollo]}`}>{hoveredLote.faseDesarrollo}</span>
              <span className="text-muted-foreground">· Siembra: {hoveredLote.fechaSiembra}</span>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// CULTIVOS — CUADERNO DIGITAL (Diario de Laboratorio)
// ═══════════════════════════════════════════════════════════════════

function CultCuadernoTab({ especies, lotes, unidades, fichas, sysUsers, onBack }: SharedProps & { onBack?: () => void }) {
  const [filterEspecie, setFilterEspecie] = useState<number|"all">("all");
  const [filterLote, setFilterLote] = useState<number|"all">("all");
  const [soloConObservacion, setSoloConObservacion] = useState(false);

  const espsFiltradas = especies.filter(e => e.activa);
  const lotesFiltrados = lotes.filter(l => l.activo && (filterEspecie === "all" || l.especieId === filterEspecie));

  // Build all entries sorted newest-first
  const entries = fichas
    .filter(f => {
      if (soloConObservacion && !f.observacion.trim()) return false;
      const lote = lotes.find(l => l.id === f.loteId);
      if (!lote) return false;
      if (filterEspecie !== "all" && lote.especieId !== filterEspecie) return false;
      if (filterLote !== "all" && f.loteId !== filterLote) return false;
      return true;
    })
    .sort((a, b) => b.fechaRevision.localeCompare(a.fechaRevision));

  const anomIcon = (f: FichaSeguimiento) => {
    if (f.muerte) return { icon:"💀", label:"Muerte del tejido", color:"text-red-600 bg-red-50 border-red-200" };
    if (f.contaminacionFungica) return { icon:"🍄", label:"Contaminación fúngica", color:"text-amber-700 bg-amber-50 border-amber-200" };
    if (f.contaminacionBacteriana) return { icon:"🦠", label:"Contaminación bacteriana", color:"text-orange-700 bg-orange-50 border-orange-200" };
    if (f.oxidacion) return { icon:"🟤", label:"Oxidación / fenolización", color:"text-yellow-700 bg-yellow-50 border-yellow-200" };
    return null;
  };

  // Group by date
  const byDate: Record<string, typeof entries> = {};
  entries.forEach(f => { byDate[f.fechaRevision] = byDate[f.fechaRevision] ?? []; byDate[f.fechaRevision].push(f); });

  return (
    <div className="space-y-5">
      <PageHeader title="Cuaderno Digital" sub="Diario de laboratorio · Todas las observaciones de seguimiento en orden cronológico" onBack={onBack}/>

      {/* Filters */}
      <div className="bg-white border border-border rounded-xl p-4 flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-[160px]"><Field label="Especie">
          <select className={inputCls} value={filterEspecie} onChange={e => { setFilterEspecie(e.target.value === "all" ? "all" : Number(e.target.value)); setFilterLote("all"); }}>
            <option value="all">Todas las especies</option>
            {espsFiltradas.map(e => <option key={e.id} value={e.id}>{e.codigoAbrev} — {e.nombreComun}</option>)}
          </select>
        </Field></div>
        <div className="flex-1 min-w-[160px]"><Field label="Lote">
          <select className={inputCls} value={filterLote} onChange={e => setFilterLote(e.target.value === "all" ? "all" : Number(e.target.value))}>
            <option value="all">Todos los lotes</option>
            {lotesFiltrados.map(l => <option key={l.id} value={l.id}>{l.codigo}</option>)}
          </select>
        </Field></div>
        <label className="flex items-center gap-2 text-sm cursor-pointer pb-2.5">
          <input type="checkbox" checked={soloConObservacion} onChange={e => setSoloConObservacion(e.target.checked)} className="rounded"/>
          Solo con observación
        </label>
        <div className="pb-2 text-xs text-muted-foreground self-end">{entries.length} registro(s)</div>
      </div>

      {/* Entries grouped by date */}
      {Object.keys(byDate).length === 0 ? (
        <div className="flex flex-col items-center py-16 gap-2">
          <FileText size={32} className="text-muted-foreground/30"/>
          <p className="text-sm text-muted-foreground">No hay entradas con los filtros seleccionados.</p>
        </div>
      ) : (
        Object.entries(byDate).map(([fecha, entradas]) => (
          <div key={fecha} className="space-y-2">
            {/* Date header */}
            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-border"/>
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest px-2">{fecha}</span>
              <div className="h-px flex-1 bg-border"/>
            </div>
            {entradas.map(f => {
              const lote = lotes.find(l => l.id === f.loteId);
              const esp = lote ? especies.find(e => e.id === lote.especieId) : null;
              const unidad = unidades.find(u => u.id === f.unidadId);
              const resp = sysUsers.find(u => u.id === f.responsableId);
              const anom = anomIcon(f);
              return (
                <div key={f.id} className={`bg-white border rounded-xl p-4 shadow-sm ${anom ? `border-l-4 ${anom.color.split(" ")[2]}` : "border-border"}`}>
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-primary">{lote?.codigo}</span>
                      <span className="text-xs text-muted-foreground">·</span>
                      <span className="font-mono text-xs text-muted-foreground">{unidad?.codigoUnidad.match(/U\d+/)?.[0] ?? `U${f.unidadId}`}</span>
                      <span className="text-xs text-muted-foreground italic">· {esp?.nombreCientifico}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {anom && <span className={`px-2 py-0.5 rounded-full border text-xs font-medium ${anom.color}`}>{anom.icon} {anom.label}</span>}
                      <Badge color="bg-secondary text-foreground">{f.respuestaFisiologica}</Badge>
                    </div>
                  </div>
                  {f.observacion && (
                    <blockquote className="mt-2 pl-3 border-l-2 border-primary/30 text-sm text-foreground italic">
                      "{f.observacion}"
                    </blockquote>
                  )}
                  <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                    <span>📅 Día {f.diasDesdeSiembra} desde siembra</span>
                    <span>·</span>
                    <span>✍ {resp?.nombre ?? f.responsableId}</span>
                    {f.pendienteValidacion && <span className="text-amber-600 font-medium">⚠ Pendiente validación</span>}
                  </div>
                </div>
              );
            })}
          </div>
        ))
      )}
    </div>
  );
}

const RESPUESTAS_FISIOLOGICAS: RespuestaFisiologica[] = [
  "Sin respuesta","Germinación","Germinación moderada","Crecimiento radicular",
  "Crecimiento de brotes","Listo para multiplicar","Listo para aclimatar",
];

function CultSeguimientoTab({ role, currentUser, especies, lotes, unidades, setUnidades, fichas, setFichas, sysUsers, showToast, onBack }: SharedProps & { onBack?: () => void }) {
  const [selectedLote, setSelectedLote] = useState<LoteSiembra|null>(null);
  const [selectedUnidad, setSelectedUnidad] = useState<UnidadFrasco|null>(null);
  const [showFichaForm, setShowFichaForm] = useState(false);
  const [confirmWarn, setConfirmWarn] = useState(false);
  const [ff, setFf] = useState<Partial<FichaSeguimiento>>({contaminacionBacteriana:false,contaminacionFungica:false,oxidacion:false,muerte:false,respuestaFisiologica:"Germinación",observacion:"",fechaRevision:TODAY});

  const loteUs = selectedLote ? unidades.filter(u=>u.loteId===selectedLote.id&&u.activo) : [];
  const unidadFichas = selectedUnidad ? fichas.filter(f=>f.unidadId===selectedUnidad.id).sort((a,b)=>a.fechaRevision.localeCompare(b.fechaRevision)) : [];
  const hayAnomalia = ff.contaminacionBacteriana||ff.contaminacionFungica||ff.oxidacion||ff.muerte;
  const saludables = loteUs.filter(u=>u.estado==="Saludable").length;
  const contaminadas = loteUs.filter(u=>u.estado==="Contaminada").length;
  const descartadas = loteUs.filter(u=>u.estado==="Descartada").length;
  const eficiencia = loteUs.length>0 ? Math.round((saludables/loteUs.length)*100) : 0;

  const resetFf = () => setFf({contaminacionBacteriana:false,contaminacionFungica:false,oxidacion:false,muerte:false,respuestaFisiologica:"Germinación",observacion:"",fechaRevision:TODAY});

  const guardarFicha = () => {
    if (!selectedUnidad||!selectedLote) return;
    if (hayAnomalia&&!confirmWarn) { setConfirmWarn(true); return; }
    const ms = new Date(ff.fechaRevision!).getTime()-new Date(selectedLote.fechaSiembra).getTime();
    const esPasante = role==="estudiante";
    const nueva: FichaSeguimiento = {
      id:Math.max(0,...fichas.map(f=>f.id))+1,
      unidadId:selectedUnidad.id, loteId:selectedLote.id,
      fechaRevision:ff.fechaRevision??TODAY, diasDesdeSiembra:Math.max(0,Math.floor(ms/86400000)),
      contaminacionBacteriana:ff.contaminacionBacteriana!, contaminacionFungica:ff.contaminacionFungica!,
      oxidacion:ff.oxidacion!, muerte:ff.muerte!,
      respuestaFisiologica:ff.respuestaFisiologica as RespuestaFisiologica,
      observacion:ff.observacion??"", responsableId:currentUser.id,
      pendienteValidacion:esPasante&&!!hayAnomalia,
    };
    setFichas(p=>[...p,nueva]);
    if (hayAnomalia&&!esPasante) {
      setUnidades(p=>p.map(u=>u.id===selectedUnidad.id?{...u,estado:(ff.muerte?"Descartada":"Contaminada") as EstadoUnidad}:u));
      showToast(`Frasco marcado como ${ff.muerte?"Descartado":"Contaminado"}.`,"warn");
    } else if (esPasante&&hayAnomalia) {
      setUnidades(p=>p.map(u=>u.id===selectedUnidad.id?{...u,pendienteValidacion:true,reportadoPorId:currentUser.id}:u));
      showToast("Reporte enviado. Pendiente de validación por técnico o docente.","warn");
    } else { showToast("Ficha registrada correctamente.","ok"); }
    setShowFichaForm(false); setConfirmWarn(false); resetFf();
  };

  const uCard: Record<EstadoUnidad,string> = {"Saludable":"border-green-200 bg-green-50","Contaminada":"border-amber-200 bg-amber-50","Descartada":"border-red-200 bg-red-50","Aclimatando":"border-blue-200 bg-blue-50"};
  const uBadge: Record<EstadoUnidad,string> = {"Saludable":"bg-green-100 text-green-700","Contaminada":"bg-amber-100 text-amber-700","Descartada":"bg-red-100 text-red-600","Aclimatando":"bg-blue-100 text-blue-700"};

  return (
    <div className="space-y-5">
      <PageHeader title="Control y Seguimiento" sub="Fichas de monitoreo · Eficiencia automática por lote (HU-041)" onBack={onBack}/>
      <div>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2">Seleccionar lote</p>
        <div className="flex flex-wrap gap-2">
          {lotes.filter(l=>l.activo).map(l=>(
            <button key={l.id} onClick={()=>{setSelectedLote(l);setSelectedUnidad(null);}} className={`px-3 py-2 rounded-lg text-xs font-medium border transition-all ${selectedLote?.id===l.id?"bg-primary text-white border-primary":"border-border bg-white text-muted-foreground hover:text-foreground"}`}>
              <span className="font-mono">{l.codigo}</span><span className="ml-1.5 opacity-70">· {especies.find(e=>e.id===l.especieId)?.nombreComun}</span>
            </button>
          ))}
          {lotes.length===0&&<p className="text-sm text-muted-foreground">No hay lotes. Crea uno en Lotes y Frascos.</p>}
        </div>
      </div>
      {selectedLote&&(
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[{l:"Eficiencia",v:`${eficiencia}%`,c:"text-primary",b:"bg-green-50"},{l:"Saludables",v:saludables,c:"text-green-700",b:"bg-green-50"},{l:"Contaminados",v:contaminadas,c:"text-amber-700",b:"bg-amber-50"},{l:"Descartados",v:descartadas,c:"text-red-600",b:"bg-red-50"}].map(s=>(
              <div key={s.l} className={`${s.b} rounded-xl p-4 border border-border`}>
                <p className={`text-2xl font-bold ${s.c}`}>{s.v}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{s.l}</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-1">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2">Frascos ({loteUs.length})</p>
              <div className="grid grid-cols-2 gap-2">
                {loteUs.map(u=>(
                  <button key={u.id} onClick={()=>setSelectedUnidad(u)} className={`p-2.5 rounded-lg border text-left transition-all ${uCard[u.estado]} ${selectedUnidad?.id===u.id?"ring-2 ring-primary":""}`}>
                    <p className="font-mono text-[10px]">{`U${u.codigoUnidad.match(/U(\d+)/)?.[1]??u.id}`}</p>
                    <p className="text-[10px] font-medium mt-0.5">{u.estado}</p>
                    {u.pendienteValidacion&&<p className="text-[9px] text-amber-700 font-bold">⚠ Val.</p>}
                  </button>
                ))}
              </div>
            </div>
            <div className="lg:col-span-2">
              {selectedUnidad?(
                <div className="space-y-4">
                  <div className="bg-white border border-border rounded-xl p-4 shadow-sm">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div>
                        <p className="font-mono text-xs font-bold text-primary break-all">{selectedUnidad.codigoUnidad}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">Resiembra R{selectedUnidad.numeroResiembra} · {selectedUnidad.estado}</p>
                        {selectedUnidad.numeroResiembra>=8&&<p className="text-xs text-amber-600 font-medium mt-1">⚠ R{selectedUnidad.numeroResiembra}/10 — Próximo al límite genético</p>}
                      </div>
                      {selectedUnidad.estado!=="Descartada"&&(
                        <button onClick={()=>setShowFichaForm(true)} className={btnPrimary}><span className="flex items-center gap-1.5"><Plus size={13}/> Nueva Revisión</span></button>
                      )}
                    </div>
                  </div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Historial de revisiones ({unidadFichas.length})</p>
                  {unidadFichas.length===0&&<p className="text-sm text-muted-foreground">Sin revisiones registradas aún.</p>}
                  {unidadFichas.map(f=>{
                    const resp=sysUsers.find(u=>u.id===f.responsableId);
                    const anoms=[f.contaminacionBacteriana&&"Bacteria",f.contaminacionFungica&&"Hongo",f.oxidacion&&"Oxidación",f.muerte&&"Muerte"].filter(Boolean);
                    return(
                      <div key={f.id} className={`bg-white border rounded-xl p-4 shadow-sm ${anoms.length>0?"border-amber-200":"border-border"}`}>
                        <div className="flex items-start justify-between gap-2">
                          <div><p className="font-semibold text-sm">Día {f.diasDesdeSiembra} — {f.fechaRevision}</p><p className="text-xs text-muted-foreground">{resp?.nombre??f.responsableId}</p></div>
                          <Badge color={anoms.length>0?"bg-amber-100 text-amber-700":"bg-green-100 text-green-700"}>{anoms.length>0?anoms.join(", "):"Sin anomalías"}</Badge>
                        </div>
                        <span className="inline-block mt-2 px-2 py-1 rounded-lg bg-secondary text-xs font-medium">{f.respuestaFisiologica}</span>
                        {f.observacion&&<p className="text-xs text-muted-foreground mt-2 italic">"{f.observacion}"</p>}
                        {f.pendienteValidacion&&<p className="text-xs text-amber-600 font-medium mt-1">⚠ Pendiente de validación por técnico o docente</p>}
                      </div>
                    );
                  })}
                </div>
              ):(
                <div className="flex flex-col items-center justify-center h-48 gap-2 text-muted-foreground">
                  <Activity size={32} className="opacity-20"/>
                  <p className="text-sm">Selecciona un frasco para ver su historial.</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}
      {showFichaForm&&selectedUnidad&&(
        <Modal onClose={()=>{setShowFichaForm(false);setConfirmWarn(false);}}>
          <div className="p-6 space-y-4">
            <h3 className="font-semibold">Nueva Ficha de Seguimiento</h3>
            <p className="font-mono text-xs text-primary break-all">{selectedUnidad.codigoUnidad}</p>
            <Field label="Fecha de revisión"><input type="date" className={inputCls} value={ff.fechaRevision??TODAY} onChange={e=>setFf(p=>({...p,fechaRevision:e.target.value}))}/></Field>
            <div>
              <label className="block text-xs font-medium text-muted-foreground uppercase tracking-widest mb-2">Anomalías detectadas</label>
              <div className="grid grid-cols-2 gap-2">
                {([["contaminacionBacteriana","Contaminación bacteriana"],["contaminacionFungica","Contaminación fúngica"],["oxidacion","Oxidación / fenolización"],["muerte","Muerte del tejido"]] as [string,string][]).map(([k,l])=>(
                  <label key={k} className={`flex items-center gap-2 p-2.5 rounded-lg border cursor-pointer text-sm transition-all ${(ff as Record<string,boolean>)[k]?"border-amber-400 bg-amber-50 text-amber-800":"border-border hover:bg-secondary"}`}>
                    <input type="checkbox" checked={(ff as Record<string,boolean>)[k]??false} onChange={e=>setFf(p=>({...p,[k]:e.target.checked}))} className="rounded"/>
                    {l}
                  </label>
                ))}
              </div>
            </div>
            <Field label="Respuesta fisiológica">
              <select className={inputCls} value={ff.respuestaFisiologica??""} onChange={e=>setFf(p=>({...p,respuestaFisiologica:e.target.value as RespuestaFisiologica}))}>
                {RESPUESTAS_FISIOLOGICAS.map(r=><option key={r}>{r}</option>)}
              </select>
            </Field>
            <Field label="Observaciones (Cuaderno Digital)">
              <textarea className={`${inputCls} resize-none`} rows={3} placeholder="Contaminación en el medio, presumiblemente por mal uso de la cámara…" value={ff.observacion??""} onChange={e=>setFf(p=>({...p,observacion:e.target.value}))}/>
            </Field>
            {hayAnomalia&&!confirmWarn&&(
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800">⚠ Se detectaron anomalías. Al confirmar, este frasco cambiará de estado. ¿Deseas continuar?</div>
            )}
            <div className="flex gap-3">
              <button onClick={guardarFicha} className={`${btnPrimary}${hayAnomalia&&!confirmWarn?" !bg-amber-600 hover:!bg-amber-700":""}`}>
                {hayAnomalia&&!confirmWarn?"Confirmar y Registrar":"Guardar Ficha"}
              </button>
              <button onClick={()=>{setShowFichaForm(false);setConfirmWarn(false);}} className={btnGhost}>Cancelar</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
