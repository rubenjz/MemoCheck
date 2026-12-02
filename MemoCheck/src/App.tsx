import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  Bell,
  Bold,
  BookOpen,
  CalendarDays,
  CakeSlice,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Fingerprint,
  HeartPulse,
  Home,
  Languages,
  Link,
  List,
  ListChecks,
  LockKeyhole,
  Menu,
  Moon,
  MoreHorizontal,
  Palette,
  PenLine,
  Pill,
  Pin,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Share2,
  Shield,
  ShoppingCart,
  SlidersHorizontal,
  Sparkles,
  StickyNote,
  Trash2,
  Type,
  UserRound,
  Users,
  Volume2,
  X,
} from "lucide-react";

type Tab = "inicio" | "calendario" | "notas" | "listas" | "mas";
type Category = "Estudio" | "Personal" | "Salud" | "Compras" | "Eventos" | "Sueño";
type Item = {
  id: number;
  title: string;
  subtitle: string;
  category: Category;
  date: string;
  time: string;
  points?: string;
  completed?: boolean;
  overdue?: boolean;
};

const categoryInfo: Record<Category, { color: string; bg: string; Icon: typeof BookOpen }> = {
  Estudio: { color: "#2563EB", bg: "#E8F1FF", Icon: BookOpen },
  Personal: { color: "#7C3AED", bg: "#F1EAFE", Icon: UserRound },
  Salud: { color: "#0F8F83", bg: "#E1F7F4", Icon: HeartPulse },
  Compras: { color: "#B56805", bg: "#FFF4D8", Icon: ShoppingCart },
  Eventos: { color: "#C42F73", bg: "#FCE8F2", Icon: CakeSlice },
  Sueño: { color: "#4F46E5", bg: "#EBEAFF", Icon: Moon },
};

const initialItems: Item[] = [
  {
    id: 1,
    title: "S6: Evaluación parcial",
    subtitle: "Tecnologías Emergentes",
    category: "Estudio",
    date: "15/11/2026",
    time: "23:59",
    points: "1 pto.",
    overdue: true,
  },
  {
    id: 2,
    title: "Proyecto 1B",
    subtitle: "Sistemas Inteligentes",
    category: "Estudio",
    date: "19/11/2026",
    time: "10:00",
    points: "10 ptos.",
  },
  {
    id: 3,
    title: "Exposiciones 1B",
    subtitle: "Sistemas Inteligentes",
    category: "Estudio",
    date: "26/11/2026",
    time: "23:59",
    points: "10 ptos.",
  },
  {
    id: 4,
    title: "Tomar medicamento",
    subtitle: "Vitamina D · 1 cápsula",
    category: "Salud",
    date: "Hoy",
    time: "20:00",
  },
  {
    id: 5,
    title: "Rutina de sueño",
    subtitle: "Prepararme para dormir",
    category: "Sueño",
    date: "Hoy",
    time: "23:00",
  },
];

const days = Array.from({ length: 30 }, (_, i) => i + 1);
const weekdays = ["L", "M", "X", "J", "V", "S", "D"];

function IconButton({
  label,
  children,
  onClick,
  className = "",
}: {
  label: string;
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button className={`icon-button ${className}`} aria-label={label} onClick={onClick}>
      {children}
    </button>
  );
}

function BottomSheet({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="sheet-layer" role="dialog" aria-modal="true" aria-label={title}>
      <button className="sheet-backdrop" aria-label="Cerrar" onClick={onClose} />
      <section className="bottom-sheet">
        <div className="sheet-handle" />
        <div className="sheet-title">
          <h2>{title}</h2>
          <IconButton label="Cerrar" onClick={onClose}>
            <X size={22} />
          </IconButton>
        </div>
        {children}
      </section>
    </div>
  );
}

function CategoryIcon({ category, size = 20 }: { category: Category; size?: number }) {
  const info = categoryInfo[category];
  return (
    <span
      className="category-icon"
      style={{ color: info.color, background: info.bg }}
      aria-label={`Categoría ${category}`}
    >
      <info.Icon size={size} />
    </span>
  );
}

function AppHeader({
  title,
  subtitle,
  onSearch,
  onSettings,
}: {
  title: string;
  subtitle?: string;
  onSearch: () => void;
  onSettings?: () => void;
}) {
  return (
    <header className="app-header">
      <div>
        <p className="eyebrow">{subtitle}</p>
        <h1>{title}</h1>
      </div>
      <div className="header-actions">
        <IconButton label="Buscar en toda la app" onClick={onSearch}>
          <Search size={22} />
        </IconButton>
        <IconButton label="Ver notificaciones">
          <Bell size={22} />
          <span className="notification-dot" />
        </IconButton>
        {onSettings && (
          <IconButton label="Abrir configuración" onClick={onSettings}>
            <Settings size={22} />
          </IconButton>
        )}
      </div>
    </header>
  );
}

function HomeScreen({
  items,
  setItems,
  onSearch,
  onCreate,
  onNavigate,
  onSettings,
  setToast,
}: {
  items: Item[];
  setItems: React.Dispatch<React.SetStateAction<Item[]>>;
  onSearch: () => void;
  onCreate: () => void;
  onNavigate: (target: Tab | "recordatorios") => void;
  onSettings: () => void;
  setToast: (v: string) => void;
}) {
  const [capture, setCapture] = useState("");
  const [counts, setCounts] = useState(true);
  const [filter, setFilter] = useState("Todos");
  const complete = (id: number) => {
    setItems((old) =>
      old.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item)),
    );
    setToast("Tarea actualizada");
  };
  const quickAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!capture.trim()) return;
    setItems((old) => [
      {
        id: Date.now(),
        title: capture,
        subtitle: "Captura rápida",
        category: "Personal",
        date: "Hoy",
        time: "Sin hora",
      },
      ...old,
    ]);
    setCapture("");
    setToast("Guardado en Inicio y Calendario");
  };
  const filtered = items.filter(
    (item) =>
      filter === "Todos" || item.category === filter || (filter === "Pendiente" && !item.completed),
  );
  return (
    <>
      <AppHeader
        title="Buenos días, Steven"
        subtitle="Lunes, 16 de noviembre"
        onSearch={onSearch}
        onSettings={onSettings}
      />
      <form className="quick-capture" onSubmit={quickAdd}>
        <Sparkles size={20} />
        <input
          value={capture}
          onChange={(e) => setCapture(e.target.value)}
          placeholder="¿Qué no quieres olvidar?"
          aria-label="Captura rápida"
        />
        <button aria-label="Guardar captura rápida" className="quick-add" type="submit">
          <Plus size={21} />
        </button>
      </form>

      <div className="section-heading compact">
        <h2>Tu resumen</h2>
        <label className="switch-row">
          <span>Mostrar</span>
          <input type="checkbox" checked={counts} onChange={() => setCounts(!counts)} />
          <i />
        </label>
      </div>
      {counts && (
        <div className="summary-grid">
          <button onClick={() => setFilter("Pendiente")}>
            <strong className="blue">3</strong>
            <span>Para hoy</span>
          </button>
          <button onClick={() => setFilter("Pendiente")}>
            <strong className="red">6</strong>
            <span>Atrasadas</span>
          </button>
          <button onClick={() => setFilter("Completado")}>
            <strong className="green">17</strong>
            <span>Completadas</span>
          </button>
        </div>
      )}

      <div className="section-heading">
        <h2>Accesos rápidos</h2>
        <button className="text-button" onClick={onCreate}>
          Editar
        </button>
      </div>
      <div className="quick-cards">
        <button
          onClick={() => onNavigate("notas")}
          aria-label="Abrir nota fijada Ideas del proyecto"
        >
          <span className="mini-icon purple">
            <Pin size={17} />
          </span>
          <b>Ideas del proyecto</b>
          <small>Nota fijada</small>
        </button>
        <button onClick={() => onNavigate("listas")} aria-label="Abrir Listas">
          <span className="mini-icon orange">
            <ListChecks size={17} />
          </span>
          <b>Listas</b>
          <small>Super, farmacia y más</small>
        </button>
        <button
          onClick={() => onNavigate("recordatorios")}
          aria-label="Abrir recordatorio de medicamento"
        >
          <span className="mini-icon teal">
            <Pill size={17} />
          </span>
          <b>Pastilla 8:00 pm</b>
          <small>En 4 horas</small>
        </button>
      </div>

      <div className="section-heading">
        <h2>Lo que viene</h2>
        <button className="filter-button" aria-label="Filtrar elementos">
          <SlidersHorizontal size={18} /> Filtros
        </button>
      </div>
      <div className="chips" role="list" aria-label="Filtros rápidos">
        {["Todos", "Pendiente", "Estudio", "Salud", "Compras"].map((v) => (
          <button key={v} className={filter === v ? "active" : ""} onClick={() => setFilter(v)}>
            {v}
          </button>
        ))}
      </div>
      <div className="timeline">
        {filtered.map((item) => (
          <TaskCard key={item.id} item={item} onComplete={() => complete(item.id)} />
        ))}
      </div>
    </>
  );
}

function TaskCard({ item, onComplete }: { item: Item; onComplete: () => void }) {
  return (
    <article className={`task-card ${item.completed ? "is-complete" : ""}`}>
      <CategoryIcon category={item.category} />
      <div className="task-copy">
        <div className="task-top">
          <span className="category-label">{item.category}</span>
          {item.points && <span className="points">{item.points}</span>}
        </div>
        <h3>{item.title}</h3>
        <p>{item.subtitle}</p>
        <span className={`date-pill ${item.overdue ? "overdue" : ""}`}>
          <Clock3 size={13} /> {item.date} · {item.time}
          {item.overdue && " · Atrasada"}
        </span>
      </div>
      <button
        className="check-button"
        aria-label={
          item.completed ? `Marcar ${item.title} como pendiente` : `Completar ${item.title}`
        }
        onClick={onComplete}
      >
        {item.completed && <Check size={17} />}
      </button>
    </article>
  );
}

function CalendarScreen({ items, onAdd }: { items: Item[]; onAdd: () => void }) {
  const [view, setView] = useState("Mes");
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  return (
    <>
      <AppHeader title="Calendario" subtitle="Organiza tu tiempo" onSearch={() => {}} />
      <div className="segmented">
        {["Mes", "Semana", "Lista"].map((v) => (
          <button className={view === v ? "active" : ""} onClick={() => setView(v)} key={v}>
            {v}
          </button>
        ))}
      </div>
      <div className="calendar-head">
        <IconButton label="Mes anterior">
          <ChevronLeft />
        </IconButton>
        <h2>Noviembre 2026</h2>
        <button className="today-button" onClick={() => setSelectedDay(16)}>
          Hoy
        </button>
        <IconButton label="Mes siguiente">
          <ChevronRight />
        </IconButton>
      </div>
      {view === "Lista" ? (
        <div className="timeline calendar-list">
          {items.map((item) => (
            <TaskCard item={item} key={item.id} onComplete={() => {}} />
          ))}
        </div>
      ) : (
        <section className="calendar-card">
          <div className="weekdays">
            {weekdays.map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>
          <div className="month-grid">
            {days.map((day) => (
              <button
                key={day}
                onClick={() => setSelectedDay(day)}
                className={`${day === 16 ? "today" : ""} ${selectedDay === day ? "selected" : ""}`}
              >
                <span>{day}</span>
                {[3, 6, 10, 15, 16, 19, 23, 26].includes(day) && (
                  <i className="day-dots">
                    <b />
                    <b />
                    <b />
                  </i>
                )}
              </button>
            ))}
          </div>
        </section>
      )}
      <div className="section-heading">
        <h2>Próximos</h2>
        <span className="days-away">Faltan 3 días</span>
      </div>
      <TaskCard item={items[1]} onComplete={() => {}} />
      {selectedDay !== null && (
        <BottomSheet title={`${selectedDay} de noviembre`} onClose={() => setSelectedDay(null)}>
          <p className="sheet-intro">Tienes 2 elementos para este día.</p>
          <TaskCard item={items[selectedDay === 15 ? 0 : 1]} onComplete={() => {}} />
          <button
            className="primary-button"
            onClick={() => {
              setSelectedDay(null);
              onAdd();
            }}
          >
            <Plus size={20} /> Agregar para este día
          </button>
        </BottomSheet>
      )}
    </>
  );
}

type Note = {
  id: number;
  title: string;
  preview: string;
  tag: string;
  color: string;
  pinned?: boolean;
  private?: boolean;
};
const initialNotes: Note[] = [
  {
    id: 1,
    title: "Ideas del proyecto",
    preview: "Agregar una sección de recursos, referencias y próximas mejoras…",
    tag: "Estudio",
    color: "#E8F1FF",
    pinned: true,
  },
  {
    id: 2,
    title: "Mi diario · 16 nov",
    preview: "Contenido privado",
    tag: "Diario",
    color: "#F1EAFE",
    private: true,
  },
  {
    id: 3,
    title: "Apuntes de clase",
    preview: "Inteligencia artificial, agentes y sistemas distribuidos…",
    tag: "Universidad",
    color: "#FFF4D8",
  },
];

function NotesScreen({ setToast }: { setToast: (s: string) => void }) {
  const [notes, setNotes] = useState(initialNotes);
  const [query, setQuery] = useState("");
  const [editor, setEditor] = useState(false);
  const [unlock, setUnlock] = useState(false);
  const [pin, setPin] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const save = () => {
    if (!title.trim()) return;
    setNotes((v) => [
      { id: Date.now(), title, preview: body || "Nota nueva", tag: "Personal", color: "#E1F7F4" },
      ...v,
    ]);
    setEditor(false);
    setTitle("");
    setBody("");
    setToast("Nota guardada");
  };
  return (
    <>
      <AppHeader title="Notas" subtitle="Tus ideas, siempre a mano" onSearch={() => {}} />
      <div className="search-field">
        <Search size={19} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar en tus notas"
          aria-label="Buscar notas"
        />
      </div>
      <div className="section-heading">
        <h2>Fijadas</h2>
        <button className="view-toggle" aria-label="Cambiar vista">
          <Menu size={20} />
        </button>
      </div>
      <div className="notes-grid">
        {notes
          .filter((n) => n.title.toLowerCase().includes(query.toLowerCase()))
          .map((note) => (
            <button
              className="note-card"
              style={{ background: note.color }}
              key={note.id}
              onClick={() => (note.private ? setUnlock(true) : setEditor(true))}
            >
              <span className="note-icons">
                {note.pinned && <Pin size={16} />}
                {note.private && <LockKeyhole size={16} />}
              </span>
              <h3>{note.title}</h3>
              <p>{note.private ? "Vista previa oculta. Toca para desbloquear." : note.preview}</p>
              <span>{note.tag} · 16 nov</span>
            </button>
          ))}
      </div>
      <button
        className="compose-button"
        onClick={() => setEditor(true)}
        aria-label="Escribir una nota nueva"
      >
        <PenLine size={22} />
      </button>
      {editor && (
        <BottomSheet title="Nueva nota" onClose={() => setEditor(false)}>
          <div className="editor-tools">
            <button aria-label="Negrita">
              <Bold size={19} />
            </button>
            <button aria-label="Lista">
              <List size={19} />
            </button>
            <button aria-label="Casillas">
              <CheckSquare size={19} />
            </button>
            <button aria-label="Fijar nota">
              <Pin size={19} />
            </button>
          </div>
          <input
            className="editor-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Título"
            aria-label="Título de nota"
            autoFocus
          />
          <textarea
            className="editor-body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Empieza a escribir…"
            aria-label="Contenido de nota"
          />
          <label className="privacy-row">
            <span>
              <LockKeyhole size={20} /> Hacer privada
            </span>
            <input type="checkbox" />
          </label>
          <button className="primary-button" onClick={save}>
            Guardar nota
          </button>
        </BottomSheet>
      )}
      {unlock && (
        <BottomSheet title="Nota privada" onClose={() => setUnlock(false)}>
          <div className="lock-illustration">
            <LockKeyhole size={30} />
            <h3>Protegida para ti</h3>
            <p>Ingresa tu PIN de 4 dígitos o usa tu huella.</p>
          </div>
          <input
            className="pin-input"
            maxLength={4}
            type="password"
            inputMode="numeric"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="••••"
            aria-label="PIN de cuatro dígitos"
          />
          <button
            className="primary-button"
            onClick={() => {
              if (pin.length === 4) {
                setUnlock(false);
                setToast("Nota desbloqueada");
              }
            }}
          >
            <LockKeyhole size={19} /> Desbloquear
          </button>
          <button
            className="secondary-button"
            onClick={() => {
              setUnlock(false);
              setToast("Huella reconocida");
            }}
          >
            <Fingerprint size={20} /> Usar huella
          </button>
        </BottomSheet>
      )}
    </>
  );
}

type Grocery = { id: number; name: string; category: string; done: boolean; qty?: string };
const initialGroceries: Grocery[] = [
  { id: 1, name: "Aguacates", category: "Frutas y verduras", done: false, qty: "3 un." },
  { id: 2, name: "Bananas", category: "Frutas y verduras", done: true, qty: "1 kg" },
  { id: 3, name: "Leche deslactosada", category: "Lácteos", done: false, qty: "2 L" },
  { id: 4, name: "Yogur natural", category: "Lácteos", done: false, qty: "6 un." },
  { id: 5, name: "Arroz", category: "Despensa", done: true, qty: "1 kg" },
];

function ListsScreen({ setToast }: { setToast: (s: string) => void }) {
  const [selectedList, setSelectedList] = useState<string | null>(null);
  const [itemsByList, setItemsByList] = useState<Record<string, Grocery[]>>({
    Supermercado: initialGroceries,
    Farmacia: [],
    "Pendientes del hogar": [],
  });
  const [addProduct, setAddProduct] = useState(false);
  const [productName, setProductName] = useState("");
  const [productQuantity, setProductQuantity] = useState("1");
  const [productUnit, setProductUnit] = useState("un.");
  const [productCategory, setProductCategory] = useState("Otros");
  const [share, setShare] = useState(false);
  const [newList, setNewList] = useState(false);
  const [newListName, setNewListName] = useState("");
  const [newListType, setNewListType] = useState("Personalizada");
  const [lists, setLists] = useState([
    { name: "Farmacia", detail: "3 pendientes", type: "Farmacia" },
    { name: "Pendientes del hogar", detail: "4 pendientes", type: "Hogar" },
  ]);
  const items = selectedList ? (itemsByList[selectedList] ?? []) : [];
  const updateItems = (update: (current: Grocery[]) => Grocery[]) => {
    if (!selectedList) return;
    setItemsByList((current) => ({
      ...current,
      [selectedList]: update(current[selectedList] ?? []),
    }));
  };
  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!productName.trim() || Number(productQuantity) <= 0) return;
    updateItems((current) => [
      ...current,
      {
        id: Date.now(),
        name: productName.trim(),
        category: productCategory,
        done: false,
        qty: `${productQuantity} ${productUnit}`,
      },
    ]);
    setProductName("");
    setProductQuantity("1");
    setProductUnit("un.");
    setProductCategory("Otros");
    setAddProduct(false);
    setToast("Producto agregado");
  };
  const sorted = [...items].sort((a, b) => Number(a.done) - Number(b.done));
  const completedCount = items.filter((item) => item.done).length;
  const progressPercent = items.length ? Math.round((completedCount / items.length) * 100) : 0;
  const supermarketItems = itemsByList.Supermercado ?? [];
  const supermarketCompleted = supermarketItems.filter((item) => item.done).length;
  const createList = () => {
    if (!newListName.trim()) return;
    setLists((current) => [
      ...current,
      { name: newListName, detail: "Lista nueva", type: newListType },
    ]);
    setItemsByList((current) => ({ ...current, [newListName]: [] }));
    setSelectedList(newListName);
    setNewList(false);
    setNewListName("");
    setToast("Lista creada");
  };
  if (!selectedList)
    return (
      <>
        <AppHeader title="Listas" subtitle="Todo lo que necesitas" onSearch={() => {}} />
        <button className="featured-list" onClick={() => setSelectedList("Supermercado")}>
          <span className="list-icon">
            <ShoppingCart />
          </span>
          <span>
            <b>Supermercado</b>
            <small>
              {supermarketCompleted} de {supermarketItems.length} comprados
            </small>
          </span>
          <span className="avatars">
            <i>S</i>
            <i>M</i>
            <i>+1</i>
          </span>
          <ChevronRight />
          <span className="progress">
            <i
              style={{
                width: `${supermarketItems.length ? (supermarketCompleted / supermarketItems.length) * 100 : 0}%`,
              }}
            />
          </span>
        </button>
        <div className="section-heading">
          <h2>Tus listas</h2>
        </div>
        {lists.map((list) => (
          <button
            className="list-row list-row-button"
            key={list.name}
            onClick={() => setSelectedList(list.name)}
          >
            <span className={`mini-icon ${list.type === "Farmacia" ? "teal" : "purple"}`}>
              {list.type === "Farmacia" ? <Pill /> : <Home />}
            </span>
            <span>
              <b>{list.name}</b>
              <small>
                {(itemsByList[list.name] ?? []).filter((item) => !item.done).length} pendientes
              </small>
            </span>
            <ChevronRight />
          </button>
        ))}
        <button className="secondary-button full" onClick={() => setNewList(true)}>
          <Plus size={20} /> Nueva lista
        </button>
        {newList && (
          <BottomSheet title="Nueva lista" onClose={() => setNewList(false)}>
            <label className="field-label">
              Nombre
              <input
                autoFocus
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                placeholder="Ej. Cumpleaños de Ana"
              />
            </label>
            <label className="field-label">
              Tipo de lista
              <select value={newListType} onChange={(e) => setNewListType(e.target.value)}>
                <option>Supermercado</option>
                <option>Farmacia</option>
                <option>Ferretería</option>
                <option>Pendientes del hogar</option>
                <option>Personalizada</option>
              </select>
            </label>
            <div className="color-picker">
              <span>Elige un color</span>
              {Object.values(categoryInfo)
                .slice(0, 5)
                .map((category) => (
                  <button
                    aria-label={`Usar color ${category.color}`}
                    key={category.color}
                    style={{ background: category.color }}
                  />
                ))}
            </div>
            <button className="primary-button" onClick={createList}>
              Crear lista
            </button>
          </BottomSheet>
        )}
      </>
    );
  const categories = [...new Set(sorted.map((i) => i.category))];
  return (
    <>
      <header className="detail-header">
        <IconButton label="Volver a listas" onClick={() => setSelectedList(null)}>
          <ChevronLeft />
        </IconButton>
        <div>
          <p className="eyebrow">
            {selectedList === "Supermercado" ? "Lista compartida" : "Lista personal"}
          </p>
          <h1>{selectedList}</h1>
        </div>
        <IconButton label="Compartir lista" onClick={() => setShare(true)}>
          <Share2 />
        </IconButton>
      </header>
      {selectedList === "Supermercado" && (
        <div className="participant-row">
          <span className="avatars">
            <i>S</i>
            <i>M</i>
            <i>A</i>
          </span>
          <span>Steven, Mamá y Ana están aquí</span>
        </div>
      )}
      <div className="progress-card">
        <div>
          <b>
            {completedCount} de {items.length} completados
          </b>
          <span>{progressPercent}%</span>
        </div>
        <span className="progress">
          <i style={{ width: `${progressPercent}%` }} />
        </span>
      </div>
      <button className="quick-capture list-add product-add-trigger" onClick={() => setAddProduct(true)}>
        <Plus size={20} />
        <span>Agregar un producto</span>
        <b>Añadir</b>
      </button>
      <button className="repeat-button">
        <RotateCcw size={17} /> Repetir lista anterior
      </button>
      {!items.length && (
        <div className="empty-list-state">
          <ShoppingCart size={24} />
          <b>Tu lista está vacía</b>
          <p>Agrega el primer producto con su cantidad y categoría.</p>
        </div>
      )}
      {categories.map((category) => (
        <section className="grocery-group" key={category}>
          <button className="group-title">
            <span>{category}</span>
            <ChevronDown size={18} />
          </button>
          {sorted
            .filter((i) => i.category === category)
            .map((item) => (
              <label className={`grocery-item ${item.done ? "done" : ""}`} key={item.id}>
                <input
                  type="checkbox"
                  checked={item.done}
                  onChange={() =>
                    updateItems((current) =>
                      current.map((product) =>
                        product.id === item.id ? { ...product, done: !product.done } : product,
                      ),
                    )
                  }
                />
                <i>{item.done && <Check size={15} />}</i>
                <span>
                  {item.name}
                  <small>{item.qty}</small>
                </span>
                <button
                  aria-label={`Eliminar ${item.name}`}
                  onClick={(e) => {
                    e.preventDefault();
                    updateItems((current) => current.filter((product) => product.id !== item.id));
                    setToast("Producto eliminado · Deshacer");
                  }}
                >
                  <Trash2 size={17} />
                </button>
              </label>
            ))}
        </section>
      ))}
      {addProduct && (
        <BottomSheet title="Agregar producto" onClose={() => setAddProduct(false)}>
          <form onSubmit={add}>
            <label className="field-label">
              Nombre del producto
              <input
                autoFocus
                required
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="Ej. Huevos"
              />
            </label>
            <div className="two-fields">
              <label className="field-label">
                Cantidad
                <input
                  required
                  min="0.1"
                  step="0.1"
                  type="number"
                  inputMode="decimal"
                  value={productQuantity}
                  onChange={(e) => setProductQuantity(e.target.value)}
                />
              </label>
              <label className="field-label">
                Unidad
                <select value={productUnit} onChange={(e) => setProductUnit(e.target.value)}>
                  <option>un.</option>
                  <option>kg</option>
                  <option>g</option>
                  <option>L</option>
                  <option>ml</option>
                  <option>paquete</option>
                </select>
              </label>
            </div>
            <label className="field-label">
              Categoría
              <select
                value={productCategory}
                onChange={(e) => setProductCategory(e.target.value)}
              >
                <option>Frutas y verduras</option>
                <option>Lácteos</option>
                <option>Despensa</option>
                <option>Bebidas</option>
                <option>Medicamentos</option>
                <option>Higiene</option>
                <option>Hogar</option>
                <option>Otros</option>
              </select>
            </label>
            <button className="primary-button" type="submit">
              <Plus size={19} /> Agregar producto
            </button>
          </form>
        </BottomSheet>
      )}
      {share && (
        <BottomSheet title={`Compartir ${selectedList}`} onClose={() => setShare(false)}>
          <div className="share-hero">
            <Users size={30} />
            <h3>Compra en equipo</h3>
            <p>Los cambios se sincronizan en tiempo real.</p>
          </div>
          <button
            className="primary-button"
            onClick={() => {
              setShare(false);
              setToast("Enlace copiado");
            }}
          >
            <Link size={19} /> Copiar enlace de invitación
          </button>
          <button className="secondary-button">
            <UserRound size={19} /> Invitar un contacto
          </button>
        </BottomSheet>
      )}
    </>
  );
}

function MoreScreen({
  dark,
  setDark,
  textSize,
  setTextSize,
  setSpecial,
}: {
  dark: boolean;
  setDark: (v: boolean) => void;
  textSize: string;
  setTextSize: (v: string) => void;
  setSpecial: (v: "recordatorios" | "sueño" | null) => void;
}) {
  const [panel, setPanel] = useState<
    "perfil" | "categorias" | "notificaciones" | "seguridad" | "idioma" | "preferencias" | null
  >(null);
  const [fingerprint, setFingerprint] = useState(true);
  const [defaultSound, setDefaultSound] = useState(true);
  const [weekStartsMonday, setWeekStartsMonday] = useState(true);
  const panelTitles = {
    perfil: "Editar perfil",
    categorias: "Categorías y colores",
    notificaciones: "Notificaciones",
    seguridad: "Seguridad y PIN",
    idioma: "Idioma",
    preferencias: "Preferencias",
  };
  return (
    <>
      <AppHeader title="Más" subtitle="memoCheck a tu manera" onSearch={() => {}} />
      <button className="profile-card" onClick={() => setPanel("perfil")}>
        <span>S</span>
        <div>
          <h2>Steven</h2>
          <p>steven@email.com</p>
        </div>
        <ChevronRight />
      </button>
      <div className="settings-group">
        <h2>Organización</h2>
        <button onClick={() => setSpecial("recordatorios")}>
          <span className="setting-icon red-soft">
            <Bell />
          </span>
          <span>
            <b>Recordatorios</b>
            <small>Medicamentos y avisos</small>
          </span>
          <ChevronRight />
        </button>
        <button onClick={() => setSpecial("sueño")}>
          <span className="setting-icon indigo-soft">
            <Moon />
          </span>
          <span>
            <b>Rutina de sueño</b>
            <small>11:00 pm – 6:30 am</small>
          </span>
          <ChevronRight />
        </button>
      </div>
      <div className="settings-group">
        <h2>Ajustes</h2>
        <label className="settings-button">
          <span className="setting-icon blue-soft">
            <Moon />
          </span>
          <span>
            <b>Modo oscuro</b>
            <small>Reduce el brillo de la pantalla</small>
          </span>
          <span className="switch-row">
            <input type="checkbox" checked={dark} onChange={(e) => setDark(e.target.checked)} />
            <i />
          </span>
        </label>
        <div className="settings-button text-setting">
          <span className="setting-icon purple-soft">
            <Type />
          </span>
          <span>
            <b>Tamaño de texto</b>
            <small>Mejora la legibilidad</small>
          </span>
          <select
            value={textSize}
            onChange={(e) => setTextSize(e.target.value)}
            aria-label="Tamaño de texto"
          >
            <option value="normal">Normal</option>
            <option value="large">Grande</option>
            <option value="xlarge">Extra grande</option>
          </select>
        </div>
        {[
          [Palette, "Categorías y colores", "categorias"],
          [Volume2, "Notificaciones", "notificaciones"],
          [Shield, "Seguridad y PIN", "seguridad"],
          [Languages, "Idioma · Español", "idioma"],
          [Settings, "Preferencias", "preferencias"],
        ].map(([I, label, id]) => {
          const C = I as typeof Settings;
          return (
            <button
              key={label as string}
              onClick={() => setPanel(id as Exclude<typeof panel, null>)}
            >
              <span className="setting-icon gray-soft">
                <C />
              </span>
              <span>
                <b>{label as string}</b>
              </span>
              <ChevronRight />
            </button>
          );
        })}
      </div>
      {panel && (
        <BottomSheet title={panelTitles[panel]} onClose={() => setPanel(null)}>
          {panel === "perfil" && (
            <>
              <div className="profile-edit-avatar">S</div>
              <label className="field-label">
                Nombre
                <input defaultValue="Steven" />
              </label>
              <label className="field-label">
                Correo
                <input defaultValue="steven@email.com" type="email" />
              </label>
              <button className="primary-button" onClick={() => setPanel(null)}>
                Guardar cambios
              </button>
            </>
          )}
          {panel === "categorias" && (
            <div className="settings-panel-list">
              {(Object.keys(categoryInfo) as Category[]).map((category) => (
                <button key={category}>
                  <CategoryIcon category={category} />
                  <span>
                    <b>{category}</b>
                    <small>Toca el color para personalizar</small>
                  </span>
                  <input
                    type="color"
                    defaultValue={categoryInfo[category].color}
                    aria-label={`Color de ${category}`}
                  />
                </button>
              ))}
            </div>
          )}
          {panel === "notificaciones" && (
            <div className="settings-panel-list">
              <label>
                <span>
                  <b>Sonido por defecto</b>
                  <small>Para recordatorios nuevos</small>
                </span>
                <span className="switch-row">
                  <input
                    type="checkbox"
                    checked={defaultSound}
                    onChange={(e) => setDefaultSound(e.target.checked)}
                  />
                  <i />
                </span>
              </label>
              <label className="field-label">
                Anticipación predeterminada
                <select defaultValue="10 minutos antes">
                  <option>Al momento</option>
                  <option>10 minutos antes</option>
                  <option>1 hora antes</option>
                  <option>1 día antes</option>
                </select>
              </label>
            </div>
          )}
          {panel === "seguridad" && (
            <div className="settings-panel-list">
              <button>
                <LockKeyhole />
                <span>
                  <b>Cambiar PIN</b>
                  <small>PIN actual configurado</small>
                </span>
                <ChevronRight />
              </button>
              <label>
                <span>
                  <b>Desbloquear con huella</b>
                  <small>Para notas privadas</small>
                </span>
                <span className="switch-row">
                  <input
                    type="checkbox"
                    checked={fingerprint}
                    onChange={(e) => setFingerprint(e.target.checked)}
                  />
                  <i />
                </span>
              </label>
            </div>
          )}
          {panel === "idioma" && (
            <div className="language-options">
              <button className="selected">
                <span>Español</span>
                <Check />
              </button>
              <button>
                <span>English</span>
                <small>Próximamente</small>
              </button>
            </div>
          )}
          {panel === "preferencias" && (
            <div className="settings-panel-list">
              <label>
                <span>
                  <b>Semana inicia el lunes</b>
                  <small>Aplicado en el calendario</small>
                </span>
                <span className="switch-row">
                  <input
                    type="checkbox"
                    checked={weekStartsMonday}
                    onChange={(e) => setWeekStartsMonday(e.target.checked)}
                  />
                  <i />
                </span>
              </label>
              <label className="field-label">
                Pantalla inicial
                <select defaultValue="Inicio">
                  <option>Inicio</option>
                  <option>Calendario</option>
                  <option>Notas</option>
                </select>
              </label>
            </div>
          )}
        </BottomSheet>
      )}
    </>
  );
}

function ReminderScreen({
  onBack,
  setToast,
}: {
  onBack: () => void;
  setToast: (s: string) => void;
}) {
  const [notify, setNotify] = useState(true);
  return (
    <>
      <header className="detail-header">
        <IconButton label="Volver" onClick={onBack}>
          <ChevronLeft />
        </IconButton>
        <div>
          <p className="eyebrow">Avisos inteligentes</p>
          <h1>Recordatorios</h1>
        </div>
        <IconButton label="Agregar recordatorio">
          <Plus />
        </IconButton>
      </header>
      <div className="segmented">
        <button className="active">Próximos</button>
        <button>Historial</button>
      </div>
      {notify && (
        <article className="notification-preview">
          <span className="app-mini">G</span>
          <div>
            <b>Hora de tu medicamento</b>
            <p>Vitamina D · 1 cápsula</p>
            <small>Ahora · 8:00 pm</small>
          </div>
          <X size={18} onClick={() => setNotify(false)} />
          <div className="notification-actions">
            <button onClick={() => setToast("Pospuesto 10 minutos")}>Posponer 10 min</button>
            <button
              onClick={() => {
                setNotify(false);
                setToast("Registrado como tomado");
              }}
            >
              Hecho / Tomado
            </button>
          </div>
        </article>
      )}
      <div className="section-heading">
        <h2>Hoy</h2>
      </div>
      <article className="reminder-card">
        <CategoryIcon category="Salud" />
        <div>
          <span className="category-label">MEDICAMENTO DIARIO</span>
          <h3>Vitamina D</h3>
          <p>1 cápsula · 8:00 pm</p>
          <span className="status-waiting">
            <Clock3 size={13} /> Pendiente
          </span>
        </div>
        <MoreHorizontal />
      </article>
      <div className="week-history">
        {["L", "M", "X", "J", "V", "S", "D"].map((d, i) => (
          <span key={d} className={i < 3 ? "taken" : ""}>
            <i>{i < 3 && <Check size={13} />}</i>
            {d}
          </span>
        ))}
      </div>
      <article className="reminder-card">
        <CategoryIcon category="Eventos" />
        <div>
          <span className="category-label">ANUAL · AVISO 1 DÍA ANTES</span>
          <h3>Cumpleaños de mamá</h3>
          <p>22 de noviembre · 9:00 am</p>
        </div>
        <MoreHorizontal />
      </article>
    </>
  );
}

function SleepScreen({ onBack, setToast }: { onBack: () => void; setToast: (s: string) => void }) {
  return (
    <>
      <header className="detail-header">
        <IconButton label="Volver" onClick={onBack}>
          <ChevronLeft />
        </IconButton>
        <div>
          <p className="eyebrow">Descansa mejor</p>
          <h1>Rutina de sueño</h1>
        </div>
      </header>
      <section className="sleep-hero">
        <Moon size={34} />
        <p>Hoy duermes a las</p>
        <strong>11:00 pm</strong>
        <span>Descanso planificado: 7 h 30 min</span>
      </section>
      <div className="time-grid">
        <button>
          <Moon />
          <span>
            <small>Dormir</small>
            <b>11:00 pm</b>
          </span>
          <PenLine />
        </button>
        <button>
          <Bell />
          <span>
            <small>Despertar</small>
            <b>6:30 am</b>
          </span>
          <PenLine />
        </button>
      </div>
      <div className="section-heading">
        <h2>Días activos</h2>
      </div>
      <div className="day-selector">
        {["L", "M", "X", "J", "V", "S", "D"].map((d, i) => (
          <button className={i < 5 ? "active" : ""} key={d}>
            {d}
          </button>
        ))}
      </div>
      <label className="settings-button standalone">
        <span className="setting-icon indigo-soft">
          <Bell />
        </span>
        <span>
          <b>Aviso previo</b>
          <small>30 min antes de dormir</small>
        </span>
        <span className="switch-row">
          <input type="checkbox" defaultChecked />
          <i />
        </span>
      </label>
      <button
        className="primary-button"
        onClick={() => setToast("Rutina guardada en el calendario")}
      >
        Guardar rutina
      </button>
    </>
  );
}

function QuickCreate({ onClose, onSave }: { onClose: () => void; onSave: (item: Item) => void }) {
  const [type, setType] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Category>("Personal");
  if (!type)
    return (
      <BottomSheet title="Captura rápida" onClose={onClose}>
        <p className="sheet-intro">¿Qué quieres guardar? Solo te tomará unos segundos.</p>
        <div className="create-options">
          {[
            [StickyNote, "Nota", "purple"],
            [CheckSquare, "Tarea", "blue"],
            [CalendarDays, "Evento", "pink"],
            [Bell, "Recordatorio", "teal"],
            [ShoppingCart, "Compra", "orange"],
          ].map(([I, label, color]) => {
            const C = I as typeof Bell;
            return (
              <button key={label as string} onClick={() => setType(label as string)}>
                <span className={`mini-icon ${color}`}>
                  <C />
                </span>
                <b>{label as string}</b>
                <ChevronRight />
              </button>
            );
          })}
        </div>
      </BottomSheet>
    );
  return (
    <BottomSheet title={`Nueva ${type.toLowerCase()}`} onClose={onClose}>
      <label className="field-label">
        Título
        <input
          autoFocus
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={`Nombre de la ${type.toLowerCase()}`}
        />
      </label>
      <div className="two-fields">
        <label className="field-label">
          Fecha
          <input type="date" defaultValue="2026-11-16" />
        </label>
        <label className="field-label">
          Hora
          <input type="time" defaultValue="18:00" />
        </label>
      </div>
      <label className="field-label">
        Categoría
        <select value={category} onChange={(e) => setCategory(e.target.value as Category)}>
          {Object.keys(categoryInfo).map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>
      <div className="color-picker">
        <span>Color automático</span>
        {Object.values(categoryInfo).map((c) => (
          <button
            aria-label={`Usar color ${c.color}`}
            key={c.color}
            style={{ background: c.color }}
          />
        ))}
      </div>
      <button
        className="primary-button"
        onClick={() =>
          title.trim() &&
          onSave({
            id: Date.now(),
            title,
            subtitle: `${type} · creada ahora`,
            category,
            date: "Hoy",
            time: "18:00",
          })
        }
      >
        Guardar
      </button>
    </BottomSheet>
  );
}

function GlobalSearch({ items, onClose }: { items: Item[]; onClose: () => void }) {
  const [q, setQ] = useState("");
  const results = items.filter((i) => i.title.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="search-overlay" role="dialog" aria-modal="true">
      <div className="search-top">
        <IconButton label="Cerrar búsqueda" onClick={onClose}>
          <ChevronLeft />
        </IconButton>
        <div className="search-field">
          <Search />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar en memoCheck"
          />
        </div>
      </div>
      <div className="chips">
        {["Todo", "Tareas", "Notas", "Listas", "Avisos"].map((v, i) => (
          <button className={i === 0 ? "active" : ""} key={v}>
            {v}
          </button>
        ))}
      </div>
      <p className="result-count">{q ? `${results.length} resultados` : "Búsquedas recientes"}</p>
      <div className="timeline">
        {(q ? results : items.slice(0, 3)).map((i) => (
          <TaskCard key={i.id} item={i} onComplete={() => {}} />
        ))}
      </div>
    </div>
  );
}

function Onboarding({ onDone }: { onDone: () => void }) {
  const [page, setPage] = useState(0);
  const data = [
    {
      icon: Sparkles,
      title: "Todo en un lugar",
      text: "Tus tareas, notas, compras y recordatorios, organizados de forma simple.",
    },
    {
      icon: Bell,
      title: "Nunca olvides nada",
      text: "Recibe avisos oportunos y captura cualquier idea en menos de 5 segundos.",
    },
    {
      icon: BookOpen,
      title: "Hecho para estudiantes",
      text: "Organiza materias, entregas y puntos sin perder de vista lo importante.",
    },
  ];
  const C = data[page].icon;
  return (
    <div className="onboarding">
      <button className="skip" onClick={onDone}>
        Saltar
      </button>
      <div className="onboard-art">
        <span />
        <i />
        <b />
        <div>
          <C size={54} />
        </div>
      </div>
      <div className="onboard-copy">
        <p className="brand-mark">
          memo<span>Check</span>
        </p>
        <h1>{data[page].title}</h1>
        <p>{data[page].text}</p>
      </div>
      {page === 2 && (
        <div className="permission-note">
          <Bell size={20} />
          <span>
            <b>Activa las notificaciones</b>
            <small>Solo para recordarte lo que tú elijas.</small>
          </span>
        </div>
      )}
      <div className="onboard-footer">
        <div className="page-dots">
          {data.map((_, i) => (
            <i key={i} className={page === i ? "active" : ""} />
          ))}
        </div>
        <button onClick={() => (page < 2 ? setPage(page + 1) : onDone())}>
          {page === 2 ? "Empezar" : "Continuar"} <ChevronRight />
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState<Tab>("inicio");
  const [items, setItems] = useState(initialItems);
  const [create, setCreate] = useState(false);
  const [search, setSearch] = useState(false);
  const [toast, setToast] = useState("");
  const [dark, setDark] = useState(false);
  const [textSize, setTextSize] = useState("normal");
  const [special, setSpecial] = useState<"recordatorios" | "sueño" | null>(null);
  const [onboarding, setOnboarding] = useState(true);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(t);
  }, [toast]);
  const content = useMemo(() => {
    if (special === "recordatorios")
      return <ReminderScreen onBack={() => setSpecial(null)} setToast={setToast} />;
    if (special === "sueño")
      return <SleepScreen onBack={() => setSpecial(null)} setToast={setToast} />;
    if (tab === "inicio")
      return (
        <HomeScreen
          items={items}
          setItems={setItems}
          onSearch={() => setSearch(true)}
          onCreate={() => setCreate(true)}
          onSettings={() => {
            setTab("mas");
            setSpecial(null);
          }}
          onNavigate={(target) => {
            if (target === "recordatorios") {
              setTab("mas");
              setSpecial("recordatorios");
              return;
            }
            setTab(target);
          }}
          setToast={setToast}
        />
      );
    if (tab === "calendario") return <CalendarScreen items={items} onAdd={() => setCreate(true)} />;
    if (tab === "notas") return <NotesScreen setToast={setToast} />;
    if (tab === "listas") return <ListsScreen setToast={setToast} />;
    return (
      <MoreScreen
        dark={dark}
        setDark={setDark}
        textSize={textSize}
        setTextSize={setTextSize}
        setSpecial={setSpecial}
      />
    );
  }, [tab, items, dark, textSize, special]);
  const nav = [
    [Home, "Inicio", "inicio"],
    [CalendarDays, "Calendario", "calendario"],
    [StickyNote, "Notas", "notas"],
    [ListChecks, "Listas", "listas"],
  ] as const;
  return (
    <div className={`prototype-stage ${dark ? "dark" : ""} text-${textSize}`}>
      <main className="phone-shell">
        {onboarding ? (
          <Onboarding onDone={() => setOnboarding(false)} />
        ) : (
          <>
            <div className="status-bar">
              <span>9:41</span>
              <span>● ◔ ▰</span>
            </div>
            <div className="screen-content">{content}</div>
            {!special && (
              <nav className="bottom-nav" aria-label="Navegación principal">
                {nav.map(([I, label, value], index) => (
                  <button
                    key={value}
                    className={`${tab === value ? "active" : ""} ${index === 2 ? "after-fab" : ""}`}
                    onClick={() => {
                      setTab(value);
                      setSpecial(null);
                    }}
                    aria-label={`Ir a ${label}`}
                  >
                    <I size={21} />
                    <span>{label}</span>
                  </button>
                ))}
                <button
                  className="fab"
                  onClick={() => setCreate(true)}
                  aria-label="Abrir captura rápida"
                >
                  <Plus size={29} />
                </button>
              </nav>
            )}
            {create && (
              <QuickCreate
                onClose={() => setCreate(false)}
                onSave={(item) => {
                  setItems((v) => [item, ...v]);
                  setCreate(false);
                  setToast("Guardado en Inicio y Calendario");
                }}
              />
            )}
            {search && <GlobalSearch items={items} onClose={() => setSearch(false)} />}
            {toast && (
              <div className="toast" role="status">
                <Check size={17} />
                {toast}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
