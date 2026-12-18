"use client";
import { useState, useRef, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  Great_Vibes,
  Dancing_Script,
  Sacramento,
  Playfair_Display,
  Bitter,
  Libre_Baskerville,
  Poppins,
  Oswald,
  Archivo_Black,
  Abril_Fatface,
  Bebas_Neue,
  Righteous,
  Pacifico,
  Space_Mono,
  Permanent_Marker,
} from "next/font/google";
import { useLayerGestures } from "../../components/useLayerGestures";
import {
  addToCart,
  getCart,
  updateCartItemQuantity,
  removeCartItem,
} from "@/lib/cart";
import { uploadCustomerImage } from "@/lib/uploadCustomerImage";
import {
  captureAndUploadDesign,
  nextPaint,
  type DesignScene,
} from "@/lib/captureDesign";
import { shrinkImage } from "@/lib/shrinkImage";
import { replaceCartItem } from "@/lib/cartEdit";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { optimized } from "@/lib/img";
import QuantityInput from "@/app/components/QuantityInput";
const greatVibes = Great_Vibes({ subsets: ["latin"], weight: ["400"] });
const dancingScript = Dancing_Script({ subsets: ["latin"], weight: ["700"] });
const sacramento = Sacramento({ subsets: ["latin"], weight: ["400"] });
const playfair = Playfair_Display({ subsets: ["latin"], weight: ["700"] });
const bitter = Bitter({ subsets: ["latin"], weight: ["800"] });
const libreBaskerville = Libre_Baskerville({ subsets: ["latin"], weight: ["700"] });
const poppins = Poppins({ subsets: ["latin"], weight: ["700"] });
const oswald = Oswald({ subsets: ["latin"], weight: ["600"] });
const archivoBlack = Archivo_Black({ subsets: ["latin"], weight: ["400"] });
const abrilFatface = Abril_Fatface({ subsets: ["latin"], weight: ["400"] });
const bebasNeue = Bebas_Neue({ subsets: ["latin"], weight: ["400"] });
const righteous = Righteous({ subsets: ["latin"], weight: ["400"] });
const pacifico = Pacifico({ subsets: ["latin"], weight: ["400"] });
const spaceMono = Space_Mono({ subsets: ["latin"], weight: ["700"] });
const permanentMarker = Permanent_Marker({ subsets: ["latin"], weight: ["400"] });

const ACCENT = "#DE4B33";

// The `products` row the admin edits for the custom tambourine.
const CUSTOM_TAMBOURINE_PRODUCT_ID = 31;

const PATTERN_SCALE_OPTS = { minScale: 1, maxScale: 8 };

const SIZES = [
  {
    id: "small",
    label: "12 CM",
    cm: 12,
    price: 100,
    img: "https://cbfwattzctamumezvreo.supabase.co/storage/v1/object/public/product-images/custom%20tambourines/small%20tambourine%20custom.png",
    drumPos: { x: 50, y: 54 },
    drumDiameterPct: 85,
  },
  {
    id: "large",
    label: "20 CM",
    cm: 20,
    price: 145,
    img: "https://cbfwattzctamumezvreo.supabase.co/storage/v1/object/public/product-images/custom%20tambourines/large%20tambourine%20custom.png",
    drumPos: { x: 51, y: 49 },
    drumDiameterPct: 82,
  },
] as const;

const MAX_CM = Math.max(...SIZES.map((s) => s.cm));
type SizeId = (typeof SIZES)[number]["id"];

const RIBBON_COLORS = [
  { id: "light-pink", label: "Light Pink", hex: "#F5C6D6" },
  { id: "light-blue", label: "Light Blue", hex: "#B9D9EC" },
  { id: "navy", label: "Navy", hex: "#22345C" },
  { id: "white", label: "White", hex: "#FFFFFF" },
  { id: "red", label: "Red", hex: "#C0392B" },
  { id: "beige", label: "Beige", hex: "#E8DCC4" },
  { id: "maroon", label: "Maroon", hex: "#6B1F2A" },
  { id: "gold", label: "Glittery Gold", hex: "#D4AF37" },
  { id: "olive", label: "Olive", hex: "#6E6E36" },
  { id: "light-purple", label: "Light Purple", hex: "#C9B6E4" },
  { id: "dark-purple", label: "Dark Purple", hex: "#4B2E6F" },
] as const;

type RibbonColorId = string;

const BG_SHAPES = [
  { id: "rectangle", label: "Rectangle" },
  { id: "pill", label: "Pill" },
  { id: "circle", label: "Circle" },
  { id: "ribbon", label: "Ribbon" },
  { id: "diamond", label: "Diamond" },
  { id: "hexagon", label: "Hexagon" },
  { id: "arch", label: "Arch" },
  { id: "heart", label: "Heart" },
  { id: "octagon", label: "Octagon" },
  { id: "cloud", label: "Cloud" },
] as const;

const FONTS = [
  { id: "vibes", label: "Great Vibes", className: greatVibes.className, previewSize: 17 },
  { id: "dancing", label: "Dancing Script", className: dancingScript.className, previewSize: 16 },
  { id: "sacramento", label: "Sacramento", className: sacramento.className, previewSize: 17 },
  { id: "playfair", label: "Playfair Display", className: playfair.className, previewSize: 15 },
  { id: "bitter", label: "Bitter Slab", className: bitter.className, previewSize: 15 },
  { id: "baskerville", label: "Libre Baskerville", className: libreBaskerville.className, previewSize: 13 },
  { id: "poppins", label: "Poppins", className: poppins.className, previewSize: 14 },
  { id: "oswald", label: "Oswald", className: oswald.className, previewSize: 15 },
  { id: "archivo", label: "Archivo Black", className: archivoBlack.className, previewSize: 14 },
  { id: "abril", label: "Abril Fatface", className: abrilFatface.className, previewSize: 15 },
  { id: "bebas", label: "Bebas Neue", className: bebasNeue.className, previewSize: 17 },
  { id: "righteous", label: "Righteous", className: righteous.className, previewSize: 14 },
  { id: "pacifico", label: "Pacifico", className: pacifico.className, previewSize: 14 },
  { id: "mono", label: "Space Mono", className: spaceMono.className, previewSize: 12 },
  { id: "marker", label: "Permanent Marker", className: permanentMarker.className, previewSize: 13 },
] as const;

type FontId = (typeof FONTS)[number]["id"];

const FONT_GROUPS: { category: string; ids: FontId[] }[] = [
  { category: "Script", ids: ["vibes", "dancing", "sacramento"] },
  { category: "Serif", ids: ["playfair", "bitter", "baskerville"] },
  { category: "Sans", ids: ["poppins", "oswald", "archivo"] },
  { category: "Display", ids: ["abril", "bebas", "righteous"] },
  { category: "Playful", ids: ["pacifico", "mono", "marker"] },
];

function getFont(id: FontId) {
  return FONTS.find((f) => f.id === id)!;
}

const CATEGORY_COLORS: Record<string, string> = {
  Script: "#B8577A",
  Serif: "#6E86C7",
  Sans: "#8FAA82",
  Display: ACCENT,
  Playful: "#C08A3E",
};

type BaseLayer = {
  id: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  z: number;
};

type TextLayer = BaseLayer & {
  type: "text";
  role: "monogram" | "message";
  content: string;
  fontSize: number;
  font: FontId;
  color: string;
  bgColor: string | null;
  bgShape: (typeof BG_SHAPES)[number]["id"];
};

type PatternLayer = BaseLayer & {
  type: "pattern";
  src: string;
  tint: string | null;
};

type FillLayer = BaseLayer & {
  type: "fill";
  colors: string[];
};

type Layer = TextLayer | PatternLayer | FillLayer;

type TambourineOrderLine = {
  id: string;
  size: SizeId;
  ribbonColor: RibbonColorId;
  quantity: number;
  inCart: boolean;
  renderedDesignUrl?: string;
  layers: Layer[];
  // Points at the picture that is still being prepared in the background
  designKey?: string;
  createdAt: number;
};

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// Gives up after `ms` so a stuck connection can never freeze the page.
function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([
    promise,
    new Promise<null>((resolve) => setTimeout(() => resolve(null), ms)),
  ]);
}

function tambourineLineId(
  size: SizeId,
  ribbonColor: RibbonColorId
) {
  return `custom-tambourine-${size}-${ribbonColor}`;
}

function ColorWheelPicker({
  value,
  onChange,
  size = 26,
}: {
  value: string;
  onChange: (color: string) => void;
  size?: number;
}) {
  return (
    <label
      className="relative inline-flex flex-shrink-0 cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-110"
      style={{
        width: size,
        height: size,
        background:
          "conic-gradient(red, yellow, lime, cyan, blue, magenta, red)",
        boxShadow: "0 0 0 1px rgba(0,0,0,0.15)",
      }}
      title="Choose any color"
    >
      <span
        className="rounded-full"
        style={{
          width: size - 8,
          height: size - 8,
          backgroundColor: value,
          boxShadow: "0 0 0 1.5px #FFFFFF",
        }}
      />

      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
      />
    </label>
  );
}

function FontPicker({
  value,
  previewText,
  onChange,
}: {
  value: FontId;
  previewText: string;
  onChange: (fontId: FontId) => void;
}) {
  const text = previewText.trim() || "Aa";

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
        {FONT_GROUPS.map((group) => (
          <span
            key={group.category}
            className="flex items-center gap-1"
          >
            <span
              className="inline-block h-1.5 w-1.5 rounded-full"
              style={{
                backgroundColor:
                  CATEGORY_COLORS[group.category],
              }}
            />

            <span
              className="text-[8px] font-medium"
              style={{
                color: "rgba(0,0,0,0.45)",
              }}
            >
              {group.category}
            </span>
          </span>
        ))}
      </div>

      <div className="grid grid-cols-5 gap-1">
        {[0, 1, 2].flatMap((row) =>
          FONT_GROUPS.map((group) => {
            const id = group.ids[row];
            const f = getFont(id);
            const isActive = value === f.id;

            return (
              <button
                type="button"
                key={f.id}
                onClick={() => onChange(f.id)}
                className={`${f.className} flex items-center justify-center rounded-lg px-1 py-2 transition-all duration-150 hover:scale-[1.05] active:scale-[0.95]`}
                style={{
                  backgroundColor:
                    isActive ? ACCENT : "#FFFFFF",
                  borderTop: `2.5px solid ${
                    isActive
                      ? ACCENT
                      : CATEGORY_COLORS[group.category]
                  }`,
                  borderLeft:
                    "1px solid rgba(0,0,0,0.1)",
                  borderRight:
                    "1px solid rgba(0,0,0,0.1)",
                  borderBottom:
                    "1px solid rgba(0,0,0,0.1)",
                }}
                title={f.label}
              >
                <span
                  className="leading-none"
                  style={{
                    fontSize: Math.min(
                      f.previewSize,
                      14
                    ),
                    color: isActive
                      ? "#FFF4E6"
                      : "#000000",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    maxWidth: "100%",
                  }}
                >
                  {text}
                </span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
export default function CustomizeTambourinePage() {
  const [size, setSize] =
    useState<SizeId>("small");
  const router = useRouter();

  // Description typed in the admin panel (empty = show the built-in text)
  const [productDescription, setProductDescription] = useState("");

  useEffect(() => {
    async function loadDescription() {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("products")
        .select("description")
        .eq("id", CUSTOM_TAMBOURINE_PRODUCT_ID)
        .maybeSingle();

      if (error) {
        console.error("Failed to load the custom tambourine description:", error.message);
        return;
      }

      setProductDescription((data?.description ?? "").trim());
    }

    loadDescription();
  }, []);
  const [ribbonColor, setRibbonColor] =
    useState<RibbonColorId>(
      RIBBON_COLORS[0].id
    );
      const [ribbonChoices, setRibbonChoices] = useState<
    readonly { id: string; label: string; hex: string }[]
  >(RIBBON_COLORS);

  // Safe lookup: current list first, then the built-in list (for
  // older cart items), then a plain gray fallback — never crashes.
  function findRibbon(id: string) {
    return (
      ribbonChoices.find((c) => c.id === id) ??
      RIBBON_COLORS.find((c) => c.id === id) ?? {
        id,
        label: id,
        hex: "#CCCCCC",
      }
    );
  }

  useEffect(() => {
    async function loadRibbonColors() {
      const supabase = createClient();

      const { data } = await supabase
        .from("products")
        .select("option_groups")
        .eq("name", "Tambourine")
        .maybeSingle();

      const groups = data?.option_groups as
        | { label: string; choices: { name: string; hex?: string }[] }[]
        | null
        | undefined;

      const group = groups?.find(
        (g) => g.label.trim().toLowerCase() === "ribbon color"
      );

      if (!group?.choices?.length) return;

      const loaded = group.choices.map((c) => ({
        id: c.name.trim().toLowerCase().replace(/\s+/g, "-"),
        label: c.name,
        hex: c.hex ?? "#CCCCCC",
      }));

      setRibbonChoices(loaded);
      // While editing, keep the ribbon that was loaded from the cart
      setRibbonColor((prev) =>
        new URLSearchParams(window.location.search).get("edit") ||
        loaded.some((c) => c.id === prev)
          ? prev
          : loaded[0].id
      );
    }

    loadRibbonColors();
  }, []);

  const [designMode, setDesignMode] =
    useState<"upload" | "build" | null>(null);

  const [layers, setLayers] = useState<Layer[]>([]);
  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const [showPreview, setShowPreview] =
    useState(false);

  // How many design pictures are being prepared in the background right now.
  // The ref copy is for the browser back-button handler, which is only set up
  // once and would otherwise see an old number.
  const [pendingCaptures, setPendingCaptures] = useState(0);
  const pendingRef = useRef(0);

  // Pressing the preview button pushes a history entry, so the
  // browser/device back button closes the preview first instead of
  // immediately leaving the customize page entirely.
  useEffect(() => {
    function handlePopState() {
      // Don't close the preview while a design picture is still being made
      if (pendingRef.current > 0) {
        window.history.pushState({ tambourinePreview: true }, "");
        return;
      }
      setShowPreview(false);
    }

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  function openPreview() {
    window.history.pushState({ tambourinePreview: true }, "");
    setShowPreview(true);
  }

  function closePreview() {
    if (window.history.state?.tambourinePreview) {
      window.history.back();
    } else {
      setShowPreview(false);
    }
  }

  const [orderQuantity, setOrderQuantity] =
    useState(1);

  const [orderLines, setOrderLines] =
    useState<TambourineOrderLine[]>([]);

  // True while a customer photo is uploading and loading
  const [photoUploading, setPhotoUploading] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);

  const stageRef =
    useRef<HTMLDivElement>(null);

  const nextZ = useRef(1);

  const patternFileInputRef =
    useRef<HTMLInputElement>(null);

  const cartSnapshotRef =
    useRef<string>("");

  const originalLayersJson = useRef("");
  const originalSize = useRef<SizeId>("small");
  const originalRenderedUrl = useRef<string | undefined>(undefined);

  // One picture per design (size + layers). Adding the same design in
  // another ribbon color reuses it instead of making it all over again.
  const captureCache = useRef<Map<string, Promise<string | undefined>>>(
    new Map()
  );

  // Pictures are made one design at a time
  const captureQueue = useRef<Promise<unknown>>(Promise.resolve());

  const gestures = useLayerGestures(
    layers,
    setLayers,
    setSelectedId
  );

  const selectedSize =
    SIZES.find((s) => s.id === size)!;
  // A tambourine only counts as customized once something is on the drum
  const hasDesign = layers.length > 0;
  const hasBackground = layers.some(
    (l) =>
      l.type === "fill" ||
      l.type === "pattern"
  );
  // Opened from the shop card with ?size=small (12 cm) or ?size=large (20 cm)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("edit")) return; // edit mode loads its own size from the cart
    const s = params.get("size");
    if (s === "small" || s === "large") setSize(s);
  }, []);
  /* -------------------------------------------------------------- */
  /* EDIT MODE: LOAD FROM CART                                      */
  /* -------------------------------------------------------------- */

  // Opened from a cart item's "edit" link: load that design and every
  // cart line that shares it (same design, same size), so the ribbon
  // colors and quantities chosen before show up again.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("edit");
    if (!id) return;

    const cart: any[] = getCart();
    const item = cart.find((i) => i.id === id);
    const c = item?.customization;
    if (!item || c?.type !== "customized-tambourine") return;

    const loadedLayers: Layer[] = Array.isArray(c.layers) ? c.layers : [];
    const layersJson = JSON.stringify(loadedLayers);
    const loadedSize: SizeId = c.size === "large" ? "large" : "small";

    const siblings = cart.filter(
      (i) =>
        i.customization?.type === "customized-tambourine" &&
        i.customization.size === c.size &&
        JSON.stringify(
          Array.isArray(i.customization.layers) ? i.customization.layers : []
        ) === layersJson
    );

    originalLayersJson.current = layersJson;
    originalSize.current = loadedSize;
    originalRenderedUrl.current = c.renderedDesignUrl;

    setEditingId(id);
    setSize(loadedSize);
    if (c.ribbonColor) setRibbonColor(c.ribbonColor);
    setLayers(loadedLayers);
    nextZ.current = loadedLayers.reduce((m, l) => Math.max(m, l.z), 0) + 1;
    setDesignMode(loadedLayers.length ? "build" : null);

    setOrderLines(
      siblings.map((s) => ({
        id: s.id,
        size: loadedSize,
        ribbonColor: s.customization.ribbonColor,
        quantity: s.quantity,
        inCart: true,
        layers: loadedLayers,
        renderedDesignUrl: s.customization.renderedDesignUrl,
        createdAt: Date.now(),
      }))
    );
  }, []);

  // If the size is changed while editing, every ribbon line follows it
  useEffect(() => {
    if (!editingId) return;
    setOrderLines((prev) =>
      prev.map((l) => (l.size === size ? l : { ...l, size }))
    );
  }, [size, editingId]);

  /* -------------------------------------------------------------- */
  /* CART SYNC                                                      */
  /* -------------------------------------------------------------- */

  useEffect(() => {
    function syncOrderWithCart() {
      const cart = getCart();

      const cartLines = cart.filter(
        (item) =>
          item.productId ===
            "custom-tambourine" &&
          item.customization?.type ===
            "customized-tambourine"
      );

      const cartById = new Map(
        cartLines.map((item) => [
          item.id,
          item,
        ])
      );

      try {
        cartSnapshotRef.current =
          JSON.stringify(cart);
      } catch {
        cartSnapshotRef.current = "";
      }

      // Anything created before the last placed order belongs to a
      // finished order, so it never shows again.
      const placedAt = Number(localStorage.getItem("orderPlacedAt") || 0);

      setOrderLines((prev) =>
        prev
          .filter((line) => line.createdAt > placedAt)
          .map((line) => {
            if (!line.inCart) {
              return line;
            }

            const cartItem = cartById.get(line.id);

            if (!cartItem) {
              return null;
            }

            const customization = cartItem.customization;

            if (
              !customization ||
              customization.type !== "customized-tambourine"
            ) {
              return null;
            }

            return {
              ...line,
              quantity: cartItem.quantity,
              layers: customization.layers ?? line.layers,
            };
          })
          .filter(
            (line): line is TambourineOrderLine => line !== null
          )
      );
    }

    function handleCartUpdated() {
      syncOrderWithCart();
    }

    function handleStorage(
      event: StorageEvent
    ) {
      if (event.key === "cart") {
        syncOrderWithCart();
      }
    }

    window.addEventListener(
      "cartUpdated",
      handleCartUpdated
    );

    window.addEventListener(
      "storage",
      handleStorage
    );

    syncOrderWithCart();

    const pollInterval =
      window.setInterval(() => {
        let currentSnapshot = "";

        try {
          currentSnapshot =
            JSON.stringify(getCart());
        } catch {
          currentSnapshot = "";
        }

        if (
          currentSnapshot !==
          cartSnapshotRef.current
        ) {
          syncOrderWithCart();
        }
      }, 150);

    return () => {
      window.removeEventListener(
        "cartUpdated",
        handleCartUpdated
      );

      window.removeEventListener(
        "storage",
        handleStorage
      );

      window.clearInterval(
        pollInterval
      );
    };
  }, []);

  

  function addMessage() {
    const id = makeId();

    setLayers((prev) => [
      ...prev,
      {
        id,
        type: "text",
        role: "message",
        content: "Your message",
        fontSize: 13,
        font: "poppins",
        color: "#000000",
        bgColor: "#FFFFFF",
        bgShape: "rectangle",
        x: selectedSize.drumPos.x,
        y: selectedSize.drumPos.y,
        scale: 1,
        rotation: 0,
        z: nextZ.current++,
      },
    ]);

    setSelectedId(id);
  }

  function addFill() {
    if (hasBackground) return;

    const id = makeId();

    setLayers((prev) => [
      ...prev,
      {
        id,
        type: "fill",
        colors: [ACCENT],
        x: 50,
        y: 50,
        scale: 1,
        rotation: 0,
        z: 0,
      },
    ]);

    setSelectedId(id);
  }

  async function handlePatternUpload(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    e.target.value = "";

    if (!file) return;

    if (hasBackground) {
      alert(
        "Please delete the existing background before adding a new one."
      );
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      alert("Please choose an image under 8MB.");
      return;
    }

    setPhotoUploading(true);

    try {
      // Phone photos are shrunk first, which makes the upload much quicker
      const smaller = await shrinkImage(file);
      const url = await uploadCustomerImage(smaller, "tambourine");

      // Wait until the picture has loaded, so the button stays locked
      // until the design is really there
      await new Promise<void>((resolve) => {
        const probe = new Image();
        probe.onload = () => resolve();
        probe.onerror = () => resolve();
        probe.src = url;
      });

      const id = makeId();

      setLayers((prev) => [
        ...prev,
        {
          id,
          type: "pattern",
          src: url,
          tint: null,
          x: 50,
          y: 50,
          scale: 1,
          rotation: 0,
          z: 0,
        },
      ]);

      setSelectedId(id);
    } catch {
      alert(
        "Couldn't upload your image. Please check your connection and try again."
      );
    } finally {
      setPhotoUploading(false);
    }
  }

  function updateLayer(
    id: string,
    patch: Partial<Layer>
  ) {
    gestures.pushHistory();

    setLayers((prev) =>
      prev.map((l) =>
        l.id === id
          ? ({
              ...l,
              ...patch,
            } as Layer)
          : l
      )
    );
  }

  function removeLayer(id: string) {
    setLayers((prev) =>
      prev.filter((l) => l.id !== id)
    );

    if (selectedId === id) {
      setSelectedId(null);
    }
  }

  function addFillColor(id: string) {
    setLayers((prev) =>
      prev.map((l) =>
        l.id === id &&
        l.type === "fill"
          ? {
              ...l,
              colors: [
                ...l.colors,
                "#FFFFFF",
              ],
            }
          : l
      )
    );
  }

  function updateFillColor(
    id: string,
    index: number,
    color: string
  ) {
    setLayers((prev) =>
      prev.map((l) => {
        if (
          l.id !== id ||
          l.type !== "fill"
        ) {
          return l;
        }

        const colors = [...l.colors];
        colors[index] = color;

        return {
          ...l,
          colors,
        };
      })
    );
  }

  function removeFillColor(
    id: string,
    index: number
  ) {
    setLayers((prev) =>
      prev.map((l) => {
        if (
          l.id !== id ||
          l.type !== "fill"
        ) {
          return l;
        }

        if (l.colors.length <= 1) {
          return l;
        }

        return {
          ...l,
          colors: l.colors.filter(
            (_, i) => i !== index
          ),
        };
      })
    );
  }

  const selectedLayer =
    layers.find(
      (l) => l.id === selectedId
    ) ?? null;

  /* -------------------------------------------------------------- */
  /* DESIGN PICTURES (made in the background)                       */
  /* -------------------------------------------------------------- */

  // Starts making the finished design picture for what is on the stage
  // right now. The same design is only made once; asking again for it
  // (another ribbon color, say) returns the same picture straight away.
  function startDesignCapture(): Promise<string | undefined> {
    const stage = stageRef.current;

    if (!stage || layers.length === 0) {
      return Promise.resolve(undefined);
    }

    const key = `${size}|${JSON.stringify(layers)}`;
    const cached = captureCache.current.get(key);
    if (cached) return cached;

    const layersSnapshot = structuredClone(layers);
    const sizeSnapshot = selectedSize;

    const targetWidth = Math.round(
      ((sizeSnapshot.cm / 2.54) * 300) /
        (sizeSnapshot.drumDiameterPct / 100)
    );

    // Counted straight away, so the preview can't be closed while this waits its turn
    pendingRef.current += 1;
    setPendingCaptures((n) => n + 1);

    const task = captureQueue.current.then(async () => {
      let url: string | null | undefined;

      try {
        setSelectedId(null);

        await nextPaint();

        const scene: DesignScene = {
          baseImageUrl: sizeSnapshot.img,
          layers: layersSnapshot,
          shape: {
            kind: "circle",
            xPct: sizeSnapshot.drumPos.x,
            yPct: sizeSnapshot.drumPos.y,
            diameterPct: sizeSnapshot.drumDiameterPct,
          },
        };

        url = await withTimeout(
          captureAndUploadDesign(stage, "tambourine", targetWidth, scene),
          30000
        );

        if (!url) {
          // One automatic retry, since a first attempt can fail on a slow phone.
          url = await withTimeout(
            captureAndUploadDesign(stage, "tambourine", targetWidth, scene),
            30000
          );
        }
      } finally {
        pendingRef.current -= 1;
        setPendingCaptures((n) => n - 1);
      }

      // Forget a failed attempt so the next try starts fresh
      if (!url) captureCache.current.delete(key);

      return url ?? undefined;
    });

    captureQueue.current = task.catch(() => undefined);
    captureCache.current.set(key, task);
    return task;
  }

  /* -------------------------------------------------------------- */
  /* EDIT MODE                                                       */
  /* -------------------------------------------------------------- */

  // Edit mode: add a ribbon color, or add to the quantity if it's already there
  function addRibbonToEditedOrder() {
    if (layers.length === 0) return;
    const existing = orderLines.find(
      (l) => l.ribbonColor === ribbonColor
    );

    if (existing) {
      updateTambourineLineQuantity(
        existing.id,
        existing.quantity + orderQuantity
      );
    } else {
      const baseId = tambourineLineId(size, ribbonColor);

      const lineId =
        layers.length > 0
          ? `${baseId}-d${Date.now().toString(36)}`
          : baseId;

      setOrderLines((prev) => [
        ...prev,
        {
          id: lineId,
          size,
          ribbonColor,
          quantity: orderQuantity,
          inCart: false,
          layers: structuredClone(layers),
          renderedDesignUrl: undefined,
          createdAt: Date.now(),
        },
      ]);
    }

    setOrderQuantity(1);
  }

  // Edit mode: apply the design and every ribbon line to the cart
  async function saveTambourineEdits() {
    if (!editingId || saving) return;

    if (orderLines.length === 0) {
      alert("Add at least one ribbon color first.");
      return;
    }

    if (layers.length === 0) {
      alert("Please add a design or photo before saving.");
      return;
    }

    setSaving(true);

    try {
      const layersJson = JSON.stringify(layers);

      const designChanged =
        layersJson !== originalLayersJson.current ||
        size !== originalSize.current;

      let renderedDesignUrl: string | undefined =
        originalRenderedUrl.current;

      if (layers.length === 0) {
        renderedDesignUrl = undefined;
      } else if (designChanged) {
        const url = await startDesignCapture();

        if (!url) {
          alert(
            "We couldn't prepare your design. Please check your connection and try again."
          );
          return;
        }

        renderedDesignUrl = url;
      }

      // Ribbon lines removed while editing leave the cart now
      removedIds.forEach((id) => removeCartItem(id));

      const currentCart = getCart();

      orderLines.forEach((line) => {
        const ribbonLabel = findRibbon(line.ribbonColor).label;

        const item = {
          id: line.id,
          productId: "custom-tambourine",
          productName: "Tambourine",
          price: selectedSize.price,
          quantity: line.quantity,
          scent: null,
          color: `${selectedSize.label} · ${ribbonLabel} Ribbon`,
          image: selectedSize.img,
          productRefId: 31,
          customization: {
            type: "customized-tambourine" as const,
            size,
            sizeCm: selectedSize.cm,
            ribbonColor: line.ribbonColor,
            layers,
            renderedDesignUrl,
          },
        };

        if (currentCart.some((i) => i.id === line.id)) {
          replaceCartItem(line.id, item);
        } else {
          addToCart(item, { open: false });
        }
      });

      originalLayersJson.current = layersJson;
      originalSize.current = size;
      originalRenderedUrl.current = renderedDesignUrl;

      setRemovedIds([]);

      setOrderLines((prev) =>
        prev.map((l) => ({
          ...l,
          size,
          inCart: true,
          layers: structuredClone(layers),
          renderedDesignUrl,
        }))
      );

            cartSnapshotRef.current = JSON.stringify(getCart());

      window.dispatchEvent(new Event("openCart"));
    } finally {
      setSaving(false);
    }
  }

  /* -------------------------------------------------------------- */
  /* NEW ORDER                                                       */
  /* -------------------------------------------------------------- */

  // The line is added straight away. Its design picture is made in the
  // background and is waited for only when the order goes to the cart.
   function addTambourineLineToOrder() {
    if (layers.length === 0) return;

    const hasAnyContent = layers.length > 0;

    const baseId = tambourineLineId(size, ribbonColor);

    const lineId = hasAnyContent
      ? `${baseId}-d${Date.now().toString(36)}`
      : baseId;

    const designSnapshot = structuredClone(layers);

    const designKey = hasAnyContent
      ? `${size}|${JSON.stringify(layers)}`
      : undefined;

    if (hasAnyContent) {
      startDesignCapture().then((url) => {
        if (!url) return;

        setOrderLines((prev) =>
          prev.map((l) =>
            l.id === lineId ? { ...l, renderedDesignUrl: url } : l
          )
        );
      });
    }

    setOrderLines((prev) => {
      const existingIndex = prev.findIndex((line) => line.id === lineId);

      if (existingIndex !== -1) {
        const updated = [...prev];

        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + orderQuantity,
        };

        return updated;
      }

      return [
        ...prev,
        {
          id: lineId,
          size,
          ribbonColor,
          quantity: orderQuantity,
          inCart: false,
          layers: designSnapshot,
          renderedDesignUrl: undefined,
          designKey,
          createdAt: Date.now(),
        },
      ];
    });

    setOrderQuantity(1);
  }

  function updateTambourineLineQuantity(
    lineId: string,
    newQuantity: number
  ) {
    if (newQuantity <= 0) {
      removeTambourineLine(lineId);
      return;
    }

    const safeQuantity = Math.max(1, newQuantity);

    const existingLine = orderLines.find((l) => l.id === lineId);

    setOrderLines((prev) =>
      prev.map((line) =>
        line.id === lineId ? { ...line, quantity: safeQuantity } : line
      )
    );

    // While editing, changes only reach the cart when you press Save
    if (existingLine?.inCart && !editingId) {
      updateCartItemQuantity(lineId, safeQuantity);
    }
  }

  function removeTambourineLine(lineId: string) {
    const line = orderLines.find((l) => l.id === lineId);

    setOrderLines((prev) => prev.filter((l) => l.id !== lineId));

    if (!line?.inCart) return;

    if (editingId) {
      // Taken out of the cart when you press Save
      setRemovedIds((prev) => [...prev, lineId]);
    } else {
      removeCartItem(lineId);
    }
  }

  async function addTambourineOrderToCart() {
      if (!orderLines.length || addingToCart) return;
    if (orderLines.some((l) => l.layers.length === 0)) return;

    setAddingToCart(true);

    try {
      // Wait for any design pictures that are still being made
      const pictures = await Promise.all(
        orderLines.map(async (line) => {
          if (line.renderedDesignUrl) return line.renderedDesignUrl;
          if (!line.designKey) return undefined;
          return (
            (await captureCache.current.get(line.designKey)) ?? undefined
          );
        })
      );

      const pictureById = new Map(
        orderLines.map((line, i) => [line.id, pictures[i]])
      );

      const currentCart = getCart();

      orderLines.forEach((line) => {
        const lineSize = SIZES.find((s) => s.id === line.size)!;
        const existing = currentCart.find((item) => item.id === line.id);

        if (existing) {
          // Set to the quantity shown in the preview, don't add on top.
          updateCartItemQuantity(line.id, line.quantity);
          return;
        }

        addToCart({
          id: line.id,
          productId: "custom-tambourine",
          productName: "Tambourine",
          price: lineSize.price,
          quantity: line.quantity,
          scent: null,
          color: `${lineSize.label} · ${findRibbon(line.ribbonColor).label} Ribbon`,
          image: lineSize.img,
          productRefId: 31,
          customization: {
            type: "customized-tambourine",
            size: line.size,
            sizeCm: lineSize.cm,
            ribbonColor: line.ribbonColor,
            layers: line.layers,
            renderedDesignUrl: pictureById.get(line.id),
          },
        });
      });

      // Keep the lines visible for the rest of this order.
      setOrderLines((prev) =>
        prev.map((line) => ({
          ...line,
          inCart: true,
          renderedDesignUrl:
            pictureById.get(line.id) ?? line.renderedDesignUrl,
        }))
      );

      cartSnapshotRef.current = JSON.stringify(getCart());

      window.dispatchEvent(new Event("openCart"));
    } finally {
      setAddingToCart(false);
    }
  }

  const totalQuantity =
    orderLines.reduce(
      (sum, line) =>
        sum + line.quantity,
      0
    );

  const totalOrderPrice =
    orderLines.reduce(
      (sum, line) =>
        sum +
        SIZES.find(
          (s) => s.id === line.size
        )!.price *
          line.quantity,
      0
    );

  const closeBlocked = pendingCaptures > 0 || saving;

  function bgShapeStyle(
    shape: TextLayer["bgShape"],
    hasContent: boolean
  ): React.CSSProperties {
    if (!hasContent) return {};

    switch (shape) {
      case "circle":
        return {
          borderRadius: "50%",
          aspectRatio: "1 / 1",
          padding: "18px 14px",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
        };

      case "pill":
        return {
          borderRadius: 999,
          padding: "6px 16px",
        };

      case "ribbon":
        return {
          padding: "6px 22px",
          clipPath:
            "polygon(6% 0%, 94% 0%, 100% 50%, 94% 100%, 6% 100%, 0% 50%)",
        };

      case "diamond":
        return {
          aspectRatio: "1 / 1",
          padding: "22px 20px",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          clipPath:
            "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)",
        };

      case "hexagon":
        return {
          padding: "14px 22px",
          clipPath:
            "polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)",
        };

      case "arch":
        return {
          padding: "10px 18px 6px",
          borderRadius:
            "999px 999px 6px 6px",
        };

      case "heart":
        return {
          aspectRatio: "1 / 1",
          padding: "10px 16px 12px",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          clipPath:
            "polygon(50.0% 23.9%, 50.2% 22.2%, 51.5% 17.5%, 54.7% 11.3%, 60.2% 5.2%, 67.7% 1.0%, 76.5% 0.0%, 85.4% 2.7%, 93.0% 8.7%, 98.2% 17.3%, 100.0% 27.3%, 98.2% 37.7%, 93.0% 47.7%, 85.4% 57.2%, 76.5% 66.0%, 67.7% 74.4%, 60.2% 82.3%, 54.7% 89.3%, 51.5% 95.0%, 50.2% 98.7%, 50.0% 100.0%, 49.8% 98.7%, 48.5% 95.0%, 45.3% 89.3%, 39.8% 82.3%, 32.3% 74.4%, 23.5% 66.0%, 14.6% 57.2%, 7.0% 47.7%, 1.8% 37.7%, 0.0% 27.3%, 1.8% 17.3%, 7.0% 8.7%, 14.6% 2.7%, 23.5% 0.0%, 32.3% 1.0%, 39.8% 5.2%, 45.3% 11.3%, 48.5% 17.5%, 49.8% 22.2%)",
        };

      case "octagon":
        return {
          padding: "12px 16px",
          clipPath:
            "polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)",
        };

      case "cloud":
        return {
          padding: "16px 20px",
          borderRadius:
            "40% 60% 55% 45% / 55% 45% 55% 45%",
        };

      case "rectangle":
      default:
        return {
          borderRadius: 8,
          padding: "4px 10px",
        };
    }
  }

  function renderLayer(
    layer: Layer,
    interactive: boolean
  ) {
    const isSelected =
      interactive &&
      layer.id === selectedId;

    if (
      layer.type === "fill" ||
      layer.type === "pattern"
    ) {
      const frameStyle: React.CSSProperties =
        {
          position: "absolute",
          left: `${selectedSize.drumPos.x}%`,
          top: `${selectedSize.drumPos.y}%`,
          width: `${selectedSize.drumDiameterPct}%`,
          aspectRatio: "1 / 1",
          borderRadius: "50%",
          overflow: "hidden",
          transform:
            "translate(-50%, -50%)",
          outline: isSelected
            ? `1.5px dashed ${ACCENT}`
            : "none",
          outlineOffset: "4px",
          touchAction:
            interactive
              ? "none"
              : undefined,
        };

      if (layer.type === "fill") {
        const background =
          layer.colors.length === 1
            ? layer.colors[0]
            : `linear-gradient(135deg, ${layer.colors.join(
                ", "
              )})`;

        return (
          <div
            key={layer.id}
            onClick={
              interactive
                ? () =>
                    setSelectedId(
                      layer.id
                    )
                : undefined
            }
            style={{
              ...frameStyle,
              background,
              cursor: interactive
                ? "pointer"
                : "default",
            }}
          />
        );
      }

      const zoom = layer.scale;
      const maxPanPct =
        (zoom - 1) * 50;

      const offsetX =
        ((layer.x - 50) / 50) *
        maxPanPct;

      const offsetY =
        ((layer.y - 50) / 50) *
        maxPanPct;

      return (
        <div
          key={layer.id}
          onPointerDown={
            interactive
              ? gestures.onPointerDown(
                  layer.id,
                  stageRef.current,
                  PATTERN_SCALE_OPTS
                )
              : undefined
          }
          onPointerMove={
            interactive
              ? gestures.onPointerMove(
                  stageRef.current
                )
              : undefined
          }
          onPointerUp={
            interactive
              ? gestures.onPointerUp
              : undefined
          }
          onWheel={
            interactive
              ? gestures.onWheelZoom(
                  layer.id,
                  PATTERN_SCALE_OPTS
                )
              : undefined
          }
          style={{
            ...frameStyle,
            cursor: interactive
              ? "grab"
              : "default",
          }}
        >
          <img
            src={layer.src}
            alt="Your uploaded pattern"
            draggable={false}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `translate(${offsetX}%, ${offsetY}%) scale(${zoom})`,
              transformOrigin:
                "center center",
            }}
          />

          {layer.tint && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundColor:
                  layer.tint,
                mixBlendMode:
                  "color",
                opacity: 0.85,
              }}
            />
          )}
        </div>
      );
    }

    const commonStyle: React.CSSProperties =
      {
        position: "absolute",
        left: `${layer.x}%`,
        top: `${layer.y}%`,
        transform: `translate(-50%, -50%) scale(${layer.scale})`,
        cursor: interactive
          ? "grab"
          : "default",
        outline: isSelected
          ? `1.5px dashed ${ACCENT}`
          : "none",
        outlineOffset: "4px",
        touchAction: interactive
          ? "none"
          : undefined,
      };

    const hasBg =
      !!layer.bgColor;

    const fontDef =
      getFont(layer.font);

    return (
      <div
        key={layer.id}
        data-text-layer="true"
        onPointerDown={
          interactive
            ? gestures.onPointerDown(
                layer.id,
                stageRef.current
              )
            : undefined
        }
        onPointerMove={
          interactive
            ? gestures.onPointerMove(
                stageRef.current
              )
            : undefined
        }
        onPointerUp={
          interactive
            ? gestures.onPointerUp
            : undefined
        }
        onWheel={
          interactive
            ? gestures.onWheelZoom(
                layer.id
              )
            : undefined
        }
        className={fontDef.className}
        style={{
          ...commonStyle,
          fontSize: layer.fontSize,
          fontWeight: 500,
          color: layer.color,
          whiteSpace: "nowrap",
          backgroundColor:
            layer.bgColor ??
            "transparent",
          boxShadow: hasBg
            ? "0 1px 4px rgba(0,0,0,0.15)"
            : "none",
          textShadow: hasBg
            ? "none"
            : "0 1px 2px rgba(255,255,255,0.6)",
          ...bgShapeStyle(
            layer.bgShape,
            hasBg
          ),
        }}
      >
        {layer.content}
      </div>
    );
  }

  return (
    <div
      style={{
        backgroundColor: "#FFF4E6",
      }}
      className="w-full min-h-screen"
    >
      <div className="flex flex-col items-center px-6 py-8">
              <button
        type="button"
        onClick={() => router.back()}
        aria-label="Go back"
className="group fixed left-6 top-[calc(var(--header-h,80px)+12px)] z-50 flex items-center gap-2 text-sm font-semibold transition-opacity duration-200 hover:opacity-60 md:left-10"
        style={{ color: "#000000" }}
      >
        <ArrowLeft
          size={20}
          strokeWidth={1.8}
          className="transition-transform duration-200 group-hover:-translate-x-1"
        />
      </button>
        <div className="relative flex w-full max-w-[220px] md:max-w-[320px] items-center justify-center">
          <div
            ref={stageRef}
            className="relative touch-none select-none"
            style={{
              width: `${
                (selectedSize.cm /
                  MAX_CM) *
                100
              }%`,
            }}
            onClick={(e) => {
              if (
                e.target ===
                stageRef.current
              ) {
                setSelectedId(null);
              }
            }}
          >
            <img
        src={optimized(selectedSize.img, 800)}
              alt="Your customized tambourine"
              className="w-full h-auto pointer-events-none"
              draggable={false}
            />

            {layers
              .slice()
              .sort(
                (a, b) =>
                  a.z - b.z
              )
              .map((layer) =>
                renderLayer(
                  layer,
                  true
                )
              )}
                          {photoUploading && (
              <div
                className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center"
                style={{ backgroundColor: "rgba(255,244,230,0.6)" }}
              >
                <span
                  className="rounded-full px-4 py-2 text-xs font-semibold"
                  style={{ backgroundColor: ACCENT, color: "#FFF4E6" }}
                >
                  Uploading your image…
                </span>
              </div>
            )}
          </div>
        </div>

        {selectedLayer && (
          <div
            className="mt-4 flex w-full max-w-[320px] flex-col gap-3 rounded-xl px-4 py-3"
            style={{
              backgroundColor:
                "#EFE3C4",
            }}
          >
            {selectedLayer.type ===
              "text" && (
              <>
                <input
                  value={
                    selectedLayer.content
                  }
                  onChange={(e) =>
                    updateLayer(
                      selectedLayer.id,
                      {
                        content:
                          e.target
                            .value,
                      }
                    )
                  }
                  className="w-full rounded-lg px-3 py-2 text-sm"
                  style={{
                    border: `1px solid ${ACCENT}`,
                    backgroundColor:
                      "#FFFFFF",
                    color: "#000000",
                  }}
                  placeholder="Your message"
                />

                <div>
                  <span
                    className="mb-1.5 block text-[11px] font-medium"
                    style={{
                      color:
                        "rgba(0,0,0,0.55)",
                    }}
                  >
                    Font
                  </span>

                  <FontPicker
                    value={
                      selectedLayer.font
                    }
                    previewText={
                      selectedLayer.content
                    }
                    onChange={(f) =>
                      updateLayer(
                        selectedLayer.id,
                        {
                          font: f,
                        }
                      )
                    }
                  />
                </div>
              </>
            )}

            {selectedLayer.type ===
              "fill" && (
              <div className="flex flex-col gap-2">
                <span
                  className="text-[11px]"
                  style={{
                    color:
                      "rgba(0,0,0,0.55)",
                  }}
                >
                  {selectedLayer.colors
                    .length === 1
                    ? "Color"
                    : "Colors (blended)"}
                </span>

                <div className="flex flex-wrap items-center gap-2">
                  {selectedLayer.colors.map(
                    (c, i) => (
                      <div
                        key={i}
                        className="relative"
                      >
                        <ColorWheelPicker
                          value={c}
                          onChange={(
                            newC
                          ) =>
                            updateFillColor(
                              selectedLayer.id,
                              i,
                              newC
                            )
                          }
                        />

                        {selectedLayer
                          .colors
                          .length >
                          1 && (
                          <button
                            type="button"
                            onClick={() =>
                              removeFillColor(
                                selectedLayer.id,
                                i
                              )
                            }
                            className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold"
                            style={{
                              backgroundColor:
                                "#000000",
                              color:
                                "#FFFFFF",
                            }}
                            title="Remove this color"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    )
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      addFillColor(
                        selectedLayer.id
                      )
                    }
                    className="flex h-6 w-6 items-center justify-center rounded-full border text-xs font-semibold transition-transform hover:scale-110"
                    style={{
                      borderColor:
                        ACCENT,
                      color:
                        ACCENT,
                    }}
                    title="Add another color"
                  >
                    +
                  </button>
                </div>

                <span
                  className="text-[10px]"
                  style={{
                    color:
                      "rgba(0,0,0,0.45)",
                  }}
                >
                  Add more than one
                  color to blend them
                  together.
                </span>
              </div>
            )}

            {selectedLayer.type ===
              "text" && (
              <>
                <div className="flex items-center gap-2">
                  <span
                    className="w-14 text-[11px]"
                    style={{
                      color:
                        "rgba(0,0,0,0.55)",
                    }}
                  >
                    Color
                  </span>

                  <ColorWheelPicker
                    value={
                      selectedLayer.color
                    }
                    onChange={(c) =>
                      updateLayer(
                        selectedLayer.id,
                        {
                          color: c,
                        }
                      )
                    }
                  />
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className="w-14 text-[11px]"
                    style={{
                      color:
                        "rgba(0,0,0,0.55)",
                    }}
                  >
                    Backing
                  </span>

                  <div className="flex flex-1 items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateLayer(
                          selectedLayer.id,
                          {
                            bgColor:
                              null,
                          }
                        )
                      }
                      className="h-6 w-6 flex-shrink-0 rounded-full border transition-transform hover:scale-110"
                      style={{
                        backgroundColor:
                          "#FFFFFF",
                        backgroundImage:
                          "linear-gradient(45deg, transparent 45%, red 45%, red 55%, transparent 55%)",
                        borderColor:
                          selectedLayer.bgColor ===
                          null
                            ? "#000000"
                            : "rgba(0,0,0,0.3)",
                        borderWidth:
                          selectedLayer.bgColor ===
                          null
                            ? 2
                            : 1,
                      }}
                      title="No backing"
                    />

                    <ColorWheelPicker
                      value={
                        selectedLayer.bgColor ??
                        "#FFFFFF"
                      }
                      onChange={(c) =>
                        updateLayer(
                          selectedLayer.id,
                          {
                            bgColor:
                              c,
                          }
                        )
                      }
                    />

                    <span
                      className="text-[10px]"
                      style={{
                        color:
                          "rgba(0,0,0,0.45)",
                      }}
                    >
                      any backing
                      color
                    </span>
                  </div>
                </div>

                {selectedLayer.bgColor && (
                  <div className="flex items-center gap-2">
                    <span
                      className="w-14 text-[11px]"
                      style={{
                        color:
                          "rgba(0,0,0,0.55)",
                      }}
                    >
                      Shape
                    </span>

                    <div className="flex flex-1 flex-wrap gap-1.5">
                      {BG_SHAPES.map(
                        (s) => (
                          <button
                            type="button"
                            key={s.id}
                            onClick={() =>
                              updateLayer(
                                selectedLayer.id,
                                {
                                  bgShape:
                                    s.id,
                                }
                              )
                            }
                            className="rounded-md px-2.5 py-1 text-[11px] transition-all"
                            style={{
                              backgroundColor:
                                selectedLayer.bgShape ===
                                s.id
                                  ? ACCENT
                                  : "#FFFFFF",
                              color:
                                selectedLayer.bgShape ===
                                s.id
                                  ? "#FFF4E6"
                                  : "rgba(0,0,0,0.6)",
                              border: `1px solid ${
                                selectedLayer.bgShape ===
                                s.id
                                  ? ACCENT
                                  : "rgba(0,0,0,0.15)"
                              }`,
                            }}
                          >
                            {s.label}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                )}
              </>
            )}

            {selectedLayer.type ===
            "pattern" ? (
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={() =>
                    removeLayer(
                      selectedLayer.id
                    )
                  }
                  className="text-[11px] font-medium underline"
                  style={{
                    color:
                      "rgba(0,0,0,0.5)",
                  }}
                >
                  delete
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => {
                    if (
                      gestures.canUndo()
                    ) {
                      gestures.undo();
                    } else {
                      removeLayer(
                        selectedLayer.id
                      );
                    }
                  }}
                  className="text-xs font-medium underline"
                  style={{
                    color: ACCENT,
                  }}
                >
                  ↺ Undo
                </button>

                <button
                  type="button"
                  onClick={() =>
                    removeLayer(
                      selectedLayer.id
                    )
                  }
                  className="text-[11px] font-medium underline"
                  style={{
                    color:
                      "rgba(0,0,0,0.5)",
                  }}
                >
                  delete
                </button>
              </div>
            )}
          </div>
        )}

        <p
          className="text-center text-[11px] mt-3 max-w-xs"
          style={{
            color:
              "rgba(0,0,0,0.45)",
          }}
        >
          Tap an item below to add it, then
          use one finger to move it and two
          fingers to pinch-zoom it into place.
        </p>
      </div>

      <div className="px-6 md:px-12 py-4 md:py-8 max-w-2xl mx-auto">
        <p
          className="uppercase tracking-[0.25em] text-xs md:text-sm mb-3"
          style={{ color: ACCENT }}
        >
          made by you, for you
        </p>

        <h1 className="font-serif leading-[1.05] mb-4">
          <span
            className="block text-3xl md:text-5xl font-bold"
            style={{ color: "#000000" }}
          >
            Customize
          </span>

          <span
            className="block text-3xl md:text-5xl font-bold"
            style={{ color: ACCENT }}
          >
            your tambourine
          </span>
        </h1>

        <p
          className="text-sm md:text-base mb-10 whitespace-pre-line"
          style={{
            color:
              "rgba(0,0,0,0.62)",
          }}
        >
          {productDescription ||
            "Make your celebrations stand out with our unique wooden tambourines. Each piece features a fully customized sticker with your chosen design and a ribbon in your preferred color, making it a wonderful, interactive keepsake for weddings and major milestones."}
        </p>

        <StepLabel
          n={1}
          title="Choose your size"
        />

        <div className="grid grid-cols-2 gap-3 mb-8">
          {SIZES.map((s) => (
            <button
              type="button"
              key={s.id}
              onClick={() =>
                setSize(s.id)
              }
              className="flex flex-col items-center justify-center gap-2 rounded-xl px-4 py-5 transition-all duration-150 hover:scale-[1.03] active:scale-[0.97] hover:shadow-md"
              style={{
                border: `1.5px solid ${
                  size === s.id
                    ? ACCENT
                    : "rgba(0,0,0,0.12)"
                }`,
                backgroundColor:
                  size === s.id
                    ? "#EFE3C4"
                    : "transparent",
              }}
            >
              <img
                     src={optimized(s.img, 96)}
                alt=""
                className="object-contain"
                style={{
                  width: `${
                    24 +
                    (s.cm /
                      MAX_CM) *
                      16
                  }px`,
                  height: `${
                    24 +
                    (s.cm /
                      MAX_CM) *
                      16
                  }px`,
                }}
              />

              <span
                className="text-xs font-semibold tracking-wide"
                style={{
                  color: "#000000",
                }}
              >
                {s.label}
              </span>

              <span
                className="text-[11px]"
                style={{
                  color:
                    "rgba(0,0,0,0.62)",
                }}
              >
                {s.price} LE
              </span>
            </button>
          ))}
        </div>

        <StepLabel
          n={2}
          title="Design the drum face (optional)"
        />

        {designMode === null ? (
          <div className="grid grid-cols-2 gap-3 mb-8">
            <button
              type="button"
              onClick={() =>
                setDesignMode(
                  "upload"
                )
              }
              className="flex flex-col items-center justify-center gap-2 rounded-xl px-4 py-6 text-center transition-all duration-150 hover:scale-[1.02] active:scale-[0.97]"
              style={{
                border: `1.5px dashed ${ACCENT}`,
                backgroundColor:
                  "#EFE3C4",
              }}
            >
              <PhotoUploadIcon />

              <span
                className="text-xs font-semibold"
                style={{
                  color: "#000000",
                }}
              >
                Upload your own
                design
              </span>

              <span
                className="text-[11px]"
                style={{
                  color:
                    "rgba(0,0,0,0.55)",
                }}
              >
                One finished image,
                shaped to the drum
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                setDesignMode(
                  "build"
                )
              }
              className="flex flex-col items-center justify-center gap-2 rounded-xl px-4 py-6 text-center transition-all duration-150 hover:scale-[1.02] active:scale-[0.97]"
              style={{
                border: `1.5px dashed ${ACCENT}`,
                backgroundColor:
                  "#EFE3C4",
              }}
            >
              <PaletteIcon />

              <span
                className="text-xs font-semibold"
                style={{
                  color: "#000000",
                }}
              >
                Design it here
              </span>

              <span
                className="text-[11px]"
                style={{
                  color:
                    "rgba(0,0,0,0.55)",
                }}
              >
                Color, photo, and
                message
              </span>
            </button>
          </div>
        ) : (
          <div className="mb-8">
            <button
              type="button"
              onClick={() =>
                setDesignMode(
                  designMode ===
                    "upload"
                    ? "build"
                    : "upload"
                )
              }
              className="mb-3 text-[11px] font-medium underline"
              style={{
                color: ACCENT,
              }}
            >
              {designMode ===
              "upload"
                ? "→ design it here instead"
                : "→ upload a different design instead"}
            </button>

            {designMode ===
              "upload" && (
              <>
                {!hasBackground && (
                  <div className="flex gap-3 mb-4">
                    <button
                      type="button"
                      onClick={() =>
                        patternFileInputRef.current?.click()
                      }
                      className="flex-1 flex items-center gap-3 rounded-xl px-4 py-4 text-left transition-colors"
                      style={{
                        border: `1.5px dashed ${ACCENT}`,
                        backgroundColor:
                          "#EFE3C4",
                      }}
                    >
                      <PhotoUploadIcon />

                      <span
                        className="text-xs md:text-sm"
                        style={{
                          color:
                            "rgba(0,0,0,0.62)",
                        }}
                      >
                        Upload your
                        own finished
                        design
                        <br />

                        <span className="text-[11px]">
                          It&apos;ll be
                          shaped to fit
                          the drum exactly
                          — pinch to zoom
                          and drag to
                          reposition it once
                          it&apos;s added.
                        </span>
                      </span>
                    </button>
                  </div>
                )}

                {hasBackground && (
                  <p
                    className="mb-4 text-xs"
                    style={{
                      color:
                        "rgba(0,0,0,0.5)",
                    }}
                  >
                    Background added —
                    delete it from the
                    stage above to choose a
                    different type.
                  </p>
                )}

                {photoUploading && (
                  <p
                    className="mb-3 text-xs"
                    style={{
                      color: ACCENT,
                    }}
                  >
                    Uploading your image…
                  </p>
                )}

                <input
                  ref={
                    patternFileInputRef
                  }
                  type="file"
                  accept="image/jpeg,image/png"
                  className="hidden"
                  onChange={
                    handlePatternUpload
                  }
                />
              </>
            )}

            {designMode ===
              "build" && (
              <div className="flex flex-col gap-6">
                {!hasBackground && (
                  <div className="flex gap-3 mb-4">
                    <div className="flex-1">
                      <p
                        className="mb-3 text-xs font-semibold uppercase tracking-[0.15em]"
                        style={{
                          color: ACCENT,
                        }}
                      >
                        Color
                      </p>

                      <button
                        type="button"
                        onClick={
                          addFill
                        }
                        className="w-full flex items-center gap-3 rounded-xl px-4 py-4 text-left transition-colors"
                        style={{
                          border: `1.5px solid ${ACCENT}`,
                          backgroundColor:
                            "#EFE3C4",
                        }}
                      >
                        <span
                          className="h-6 w-6 flex-shrink-0 rounded-full"
                          style={{
                            background:
                              "conic-gradient(red, yellow, lime, cyan, blue, magenta, red)",
                          }}
                        />

                        <span
                          className="text-xs md:text-sm"
                          style={{
                            color:
                              "rgba(0,0,0,0.62)",
                          }}
                        >
                          Add a solid
                          color or blend
                          <br />

                          <span className="text-[11px]">
                            Pick one color,
                            or add more to
                            blend them.
                          </span>
                        </span>
                      </button>
                    </div>

                    <div className="flex-1">
                      <p
                        className="mb-3 text-xs font-semibold uppercase tracking-[0.15em]"
                        style={{
                          color: ACCENT,
                        }}
                      >
                        Photo
                      </p>

                      <button
                        type="button"
                        onClick={() =>
                          patternFileInputRef.current?.click()
                        }
                        className="w-full flex items-center gap-3 rounded-xl px-4 py-4 text-left transition-colors"
                        style={{
                          border: `1.5px dashed ${ACCENT}`,
                          backgroundColor:
                            "#EFE3C4",
                        }}
                      >
                        <PhotoUploadIcon />

                        <span
                          className="text-xs md:text-sm"
                          style={{
                            color:
                              "rgba(0,0,0,0.62)",
                          }}
                        >
                          Add your own
                          photo
                          <br />

                          <span className="text-[11px]">
                            JPG, PNG up
                            to 8MB —
                            pinch to zoom
                            and drag once
                            it&apos;s added.
                          </span>
                        </span>
                      </button>
                    </div>
                  </div>
                )}

                {hasBackground && (
                  <p
                    className="mb-4 text-xs"
                    style={{
                      color:
                        "rgba(0,0,0,0.5)",
                    }}
                  >
                    Background added —
                    delete it from the
                    stage above to choose a
                    different type.
                  </p>
                )}

                <input
                  ref={
                    patternFileInputRef
                  }
                  type="file"
                  accept="image/jpeg,image/png"
                  className="hidden"
                  onChange={
                    handlePatternUpload
                  }
                />

                <div>
                  <p
                    className="mb-3 text-xs font-semibold uppercase tracking-[0.15em]"
                    style={{
                      color: ACCENT,
                    }}
                  >
                    Message
                  </p>

                  <button
                    type="button"
                    onClick={
                      addMessage
                    }
                    className="w-full rounded-xl px-4 py-3 text-sm font-medium transition-all duration-150 hover:scale-[1.01] active:scale-[0.98]"
                    style={{
                      backgroundColor:
                        "#FFFFFF",
                      border: `1px solid ${ACCENT}`,
                      color: ACCENT,
                    }}
                  >
                    + Add a message
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

               {!hasDesign && (
          <p className="mt-8 text-xs font-medium" style={{ color: ACCENT }}>
            Add a design, photo, color or message to continue.
          </p>
        )}

        <div className={`flex items-center gap-4 ${hasDesign ? "mt-8" : "mt-3"}`}>
                              <button
            type="button"
            onClick={() => {
              if (photoUploading || !hasDesign) return;
              openPreview();
            }}
            disabled={photoUploading || !hasDesign}
            className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-8 py-3 rounded-full text-sm md:text-base font-medium transition-all duration-150 hover:scale-[1.03] active:scale-[0.97] hover:brightness-90 active:brightness-75 disabled:cursor-not-allowed disabled:opacity-50"
            style={{
              backgroundColor: ACCENT,
              color: "#FFF4E6",
            }}
          >
            {photoUploading
              ? "Uploading image…"
              : editingId
              ? "Review my changes"
              : "Preview my tambourine"}
          </button>

          <span
            className="text-lg font-semibold"
            style={{
              color: "#000000",
            }}
          >
            {selectedSize.price} LE
          </span>
        </div>
      </div>

     {showPreview && (
  <div
    className="fixed inset-0 z-[9999] overflow-y-auto"
    style={{
      backgroundColor: "#FFF4E6",
      isolation: "isolate",
    }}
  >
    {/* CLOSE BUTTON */}
   <button
  type="button"
  onClick={closePreview}
  disabled={closeBlocked}
  aria-label="Close preview"
  className="fixed right-4 top-4 z-[10000] flex h-12 w-12 items-center justify-center rounded-full transition-all duration-150 hover:scale-110 active:scale-90 disabled:opacity-40"
  style={{
    backgroundColor: "#FFFFFF",
    color: "#000000",
    border: "2px solid rgba(0,0,0,0.18)",
    boxShadow: "0 4px 18px rgba(0,0,0,0.20)",
    fontSize: "25px",
    lineHeight: "1",
    fontWeight: 700,
    padding: 0,
    minWidth: "48px",
    minHeight: "48px",
    WebkitTextFillColor: "#000000",
  }}
>
  <span
    aria-hidden="true"
    style={{
      display: "block",
      lineHeight: 1,
      color: "#000000",
      WebkitTextFillColor: "#000000",
    }}
  >
    ×
  </span>
</button>



    {/* Shown while design pictures are being made in the background */}
    {closeBlocked && (
      <span
        className="fixed left-4 top-6 z-[10000] rounded-full px-4 py-2 text-xs font-semibold"
        style={{ backgroundColor: ACCENT, color: "#FFF4E6" }}
      >
        {saving ? "Saving…" : "Preparing your design…"}
      </span>
    )}

    {/* PREVIEW CONTENT */}
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-6 py-16">
      <div className="relative flex w-full max-w-[220px] md:max-w-[320px] items-center justify-center">
        <div
          className="relative"
          style={{
            width: `${
              (selectedSize.cm / MAX_CM) * 100
            }%`,
          }}
        >
          <img
            src={optimized(selectedSize.img, 800)}
            alt="Your customized tambourine"
            className="w-full h-auto"
            draggable={false}
          />

          {layers
            .slice()
            .sort((a, b) => a.z - b.z)
            .map((layer) =>
              renderLayer(layer, false)
            )}
        </div>
      </div>

      <div className="flex w-full max-w-sm flex-col items-center gap-4">
        {editingId && (
          <p
            className="text-center text-xs"
            style={{ color: "rgba(0,0,0,0.55)" }}
          >
            Editing your order — change the ribbons and quantities
            below, then press Save changes.
          </p>
        )}

        <div className="flex w-full items-center gap-3">
          <span
            className="text-xs font-semibold uppercase tracking-[0.15em]"
            style={{
              color: ACCENT,
            }}
          >
            Ribbon
          </span>

          <span
            className="h-7 w-7 flex-shrink-0 rounded-full"
            style={{
                            backgroundColor: findRibbon(ribbonColor).hex,
              border:
                "1.5px solid rgba(0,0,0,0.15)",
              boxShadow:
                               ribbonColor === "gold" || ribbonColor === "glittery-gold"
                  ? "inset 0 0 6px rgba(255,255,255,0.6)"
                  : undefined,
            }}
          />

          <select
            value={ribbonColor}
            onChange={(e) =>
              setRibbonColor(
                e.target.value as RibbonColorId
              )
            }
            className="flex-1 rounded-xl px-3 py-2.5 text-sm outline-none"
            style={{
              border:
                "1.5px solid rgba(0,0,0,0.15)",
              backgroundColor: "#FFFFFF",
              color: "#000000",
            }}
          >
                        {ribbonChoices.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-4">
          <span
            className="text-xs font-semibold uppercase tracking-[0.15em]"
            style={{
              color: ACCENT,
            }}
          >
            Quantity
          </span>

          <div
            className="flex items-center rounded-full px-1 py-1"
            style={{
              backgroundColor: "#FFFFFF",
              border: `1px solid ${ACCENT}`,
              color: "#000000",
              colorScheme: "light",
            }}
          >
            <button
              type="button"
              onClick={() =>
                setOrderQuantity((q) =>
                  Math.max(1, q - 1)
                )
              }
              className="flex h-8 w-8 items-center justify-center rounded-full text-lg font-semibold transition-all hover:scale-110 active:scale-95"
              style={{
                backgroundColor: "#EFE3C4",
                color: "#000000",
              }}
            >
              −
            </button>

                       <QuantityInput
              value={orderQuantity}
              onCommit={(n) => setOrderQuantity(n)}
              className="h-8 w-12 rounded-full text-center text-sm font-semibold"
              style={{
                border: `1px solid ${ACCENT}`,
                WebkitTextFillColor: "#000000",
              }}
            />

            <button
              type="button"
              onClick={() =>
                setOrderQuantity((q) => q + 1)
              }
              className="flex h-8 w-8 items-center justify-center rounded-full text-lg font-semibold transition-all hover:scale-110 active:scale-95"
              style={{
                backgroundColor: "#EFE3C4",
                color: "#000000",
              }}
            >
              +
            </button>
          </div>
        </div>

       <button
  type="button"
  onClick={editingId ? addRibbonToEditedOrder : addTambourineLineToOrder}
  disabled={saving}
  className="w-full rounded-full border-2 px-8 py-3 text-sm font-bold uppercase tracking-[0.1em] transition-all duration-150 hover:-translate-y-0.5 disabled:opacity-40"
  style={{
    backgroundColor: "transparent",
    borderColor: ACCENT,
    color: ACCENT,
  }}
>
  {editingId ? "+ Add this ribbon" : "+ Add to Order"}
</button>

        {orderLines.length > 0 && (
          <div className="flex w-full flex-col gap-2">
            {orderLines.map((line) => {
              const lineSize =
                SIZES.find(
                  (s) => s.id === line.size
                )!;

                           const ribbon = findRibbon(line.ribbonColor);

              const preparing =
                !!line.designKey &&
                !line.renderedDesignUrl &&
                pendingCaptures > 0;

              return (
                <div
                  key={line.id}
                  className="rounded-2xl p-3"
                  style={{
                    backgroundColor: "#EFE3C4",
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-4 w-4 rounded-full"
                        style={{
                          backgroundColor:
                            ribbon.hex,
                          border:
                            "1px solid rgba(0,0,0,0.15)",
                        }}
                      />

                      <span
                        className="text-sm font-semibold"
                        style={{
                          color: "#000000",
                        }}
                      >
                        {lineSize.label} ·{" "}
                        {ribbon.label} Ribbon
                      </span>
                    </div>

                    <div className="flex flex-shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          updateTambourineLineQuantity(
                            line.id,
                            line.quantity - 1
                          )
                        }
                        className="flex h-7 w-7 items-center justify-center rounded-full text-base font-bold"
                        style={{
                          backgroundColor: "#000000",
                          color: "#FFFFFF",
                        }}
                      >
                        −
                      </button>

                                           <QuantityInput
                        value={line.quantity}
                        onCommit={(n) =>
                          updateTambourineLineQuantity(line.id, n)
                        }
                        className="h-7 w-11 rounded-full text-center text-sm font-semibold"
                        style={{
                          border: `1px solid ${ACCENT}`,
                          WebkitTextFillColor: "#000000",
                        }}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          updateTambourineLineQuantity(
                            line.id,
                            line.quantity + 1
                          )
                        }
                        className="flex h-7 w-7 items-center justify-center rounded-full text-base font-bold"
                        style={{
                          backgroundColor: "#000000",
                          color: "#FFFFFF",
                        }}
                      >
                        +
                      </button>

                      <span
                        className="ml-2 min-w-[60px] text-right text-sm font-bold"
                        style={{
                          color: ACCENT,
                        }}
                      >
                        {lineSize.price *
                          line.quantity}{" "}
                        LE
                      </span>
                    </div>
                  </div>

                  <div className="mt-1 flex items-center justify-between">
                    <span
                      className="text-[11px]"
                      style={{ color: "rgba(0,0,0,0.45)" }}
                    >
                      {preparing ? "preparing your design…" : ""}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        removeTambourineLine(
                          line.id
                        )
                      }
                      className="text-xs underline opacity-50 hover:opacity-100"
                      style={{
                        color: "#000000",
                      }}
                    >
                      remove
                    </button>
                  </div>
                </div>
              );
            })}

            <div
              className="mt-1 flex items-center justify-between rounded-2xl px-5 py-3"
              style={{
                border: `1px solid ${ACCENT}`,
              }}
            >
              <span
                className="text-sm font-semibold"
                style={{
                  color: "#000000",
                }}
              >
                {totalQuantity} tambourine
                {totalQuantity !== 1 ? "s" : ""}{" "}
                total
              </span>

              <span
                className="text-lg font-bold"
                style={{
                  color: ACCENT,
                }}
              >
                {totalOrderPrice} LE
              </span>
            </div>

            {editingId ? (
              <button
                type="button"
                onClick={saveTambourineEdits}
                disabled={saving}
                className="mt-1 inline-flex items-center justify-center gap-2 rounded-full px-10 py-3 text-sm font-semibold transition-all duration-150 hover:scale-[1.03] active:scale-[0.97] hover:brightness-90 disabled:opacity-60"
                style={{
                  backgroundColor: ACCENT,
                  color: "#FFF4E6",
                }}
              >
                {saving ? "Saving…" : "Save changes"}
              </button>
            ) : (
              <button
                type="button"
                onClick={addTambourineOrderToCart}
                disabled={addingToCart}
                className="mt-1 inline-flex items-center justify-center gap-2 rounded-full px-10 py-3 text-sm font-semibold transition-all duration-150 hover:scale-[1.03] active:scale-[0.97] hover:brightness-90 disabled:opacity-60"
                style={{
                  backgroundColor: ACCENT,
                  color: "#FFF4E6",
                }}
              >
                {addingToCart ? "Adding…" : "Add Order to Cart"}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  </div>
)}
    </div>
  );
}

function StepLabel({
  n,
  title,
}: {
  n: number;
  title: string;
}) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <span
        className="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-semibold"
        style={{
          backgroundColor: ACCENT,
          color: "#FFF4E6",
        }}
      >
        {n}
      </span>

      <span
        className="uppercase tracking-[0.15em] text-[11px] font-medium"
        style={{
          color: "#000000",
        }}
      >
        {title}
      </span>
    </div>
  );
}

function PhotoUploadIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#DE4B33"
      strokeWidth="1.6"
    >
      <rect
        x="3"
        y="5"
        width="18"
        height="14"
        rx="2"
      />
      <circle
        cx="9"
        cy="10"
        r="1.6"
        fill="#DE4B33"
        stroke="none"
      />
      <path d="M21 16l-5.5-5.5L9 17" />
    </svg>
  );
}

function PaletteIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#DE4B33"
      strokeWidth="1.6"
    >
      <path d="M12 3a9 9 0 1 0 0 18c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.2 0-1 .8-1.5 1.8-1.5H16a5 5 0 0 0 5-5c0-4-4-7-9-7Z" />
      <circle
        cx="7.5"
        cy="10.5"
        r="1.1"
        fill="#DE4B33"
        stroke="none"
      />
      <circle
        cx="11"
        cy="7"
        r="1.1"
        fill="#DE4B33"
        stroke="none"
      />
      <circle
        cx="15.5"
        cy="8.5"
        r="1.1"
        fill="#DE4B33"
        stroke="none"
      />
    </svg>
  );
}