import React, { useEffect, useRef, useState } from 'react';
import esriConfig from '@arcgis/core/config';
import ArcGISMap from '@arcgis/core/Map';
import Basemap from '@arcgis/core/Basemap';
import TileLayer from '@arcgis/core/layers/TileLayer';
import GraphicsLayer from '@arcgis/core/layers/GraphicsLayer';
import MapView from '@arcgis/core/views/MapView';
import SceneView from '@arcgis/core/views/SceneView';
import Graphic from '@arcgis/core/Graphic';
import Point from '@arcgis/core/geometry/Point';
import Polyline from '@arcgis/core/geometry/Polyline';
import Polygon from '@arcgis/core/geometry/Polygon';
import Circle from '@arcgis/core/geometry/Circle';
import SimpleMarkerSymbol from '@arcgis/core/symbols/SimpleMarkerSymbol';
import SimpleLineSymbol from '@arcgis/core/symbols/SimpleLineSymbol';
import SimpleFillSymbol from '@arcgis/core/symbols/SimpleFillSymbol';
import TextSymbol from '@arcgis/core/symbols/TextSymbol';
import ScaleBar from '@arcgis/core/widgets/ScaleBar';
import * as reactiveUtils from '@arcgis/core/core/reactiveUtils';

import { TelecomAsset, GISLayerConfig } from '../../types/gis';
import { GOVERNORATES, OMAN_CENTER, OMAN_DEFAULT_ZOOM } from '../../data/omanGeography';
import { distanceMeters } from '../../services/arcgisAdapter';

export type BasemapId = 'light' | 'street' | 'satellite' | 'terrain';

export type MapInteractionMode =
  | 'pan'
  | 'identify'
  | 'draw-point'
  | 'draw-line'
  | 'draw-polygon'
  | 'measure-distance'
  | 'measure-area';

export interface GisMapHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  getCenter: () => [number, number];
  getZoom: () => number;
  goTo: (center: [number, number], zoom: number) => void;
}

export interface CustomPolylineOverlay {
  id: string;
  label?: string;
  path: [number, number][];
  color: string;
  weight?: number;
  dashed?: boolean;
}

export interface CustomPolygonOverlay {
  id: string;
  label?: string;
  polygon: [number, number][];
  color: string;
  fillOpacity?: number;
  dashed?: boolean;
}

interface OmanGisMapProps {
  assets: TelecomAsset[];
  layers?: GISLayerConfig[];
  selectedAssetId?: string | null;
  highlightAssetIds?: string[];
  traceEdges?: [number, number][][];
  customPolylines?: CustomPolylineOverlay[];
  customPolygons?: CustomPolygonOverlay[];
  bufferCircles?: { center: [number, number]; radiusMeters: number; color?: string }[];
  showGovernorateBoundaries?: boolean;
  showHeatCircles?: { center: [number, number]; radius: number; intensity: number; label: string }[];
  basemap?: BasemapId;
  view3D?: boolean;
  interactionMode?: MapInteractionMode;
  center?: [number, number];
  zoom?: number;
  flyTo?: { center: [number, number]; zoom: number; key?: string | number } | null;
  showAllZoom?: boolean;
  showLegend?: boolean;
  heightClass?: string;
  onSelectAsset?: (asset: TelecomAsset) => void;
  onSelectGovernorate?: (govName: string) => void;
  onMapClickCoord?: (lat: number, lng: number) => void;
  onDrawComplete?: (
    kind: 'point' | 'line' | 'polygon' | 'measure-distance' | 'measure-area',
    coords: [number, number][],
    metricValue: number
  ) => void;
  onZoomChange?: (zoom: number) => void;
  mapRefOut?: React.MutableRefObject<GisMapHandle | null>;
}

// Configure optional ArcGIS API Key if provided via environment
const configuredApiKey = import.meta.env.VITE_ARCGIS_API_KEY as string | undefined;
if (configuredApiKey) {
  esriConfig.apiKey = configuredApiKey;
}

function createArcGISBasemap(id: BasemapId): Basemap {
  if (id === 'satellite') {
    return new Basemap({
      id: 'esri-imagery',
      title: 'Esri World Imagery',
      baseLayers: [
        new TileLayer({
          url: 'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer',
        }),
      ],
      referenceLayers: [
        new TileLayer({
          url: 'https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer',
        }),
      ],
    });
  }
  if (id === 'street') {
    return new Basemap({
      id: 'esri-streets',
      title: 'Esri World Street Map',
      baseLayers: [
        new TileLayer({
          url: 'https://services.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer',
        }),
      ],
    });
  }
  if (id === 'terrain') {
    return new Basemap({
      id: 'esri-topo',
      title: 'Esri World Topographic',
      baseLayers: [
        new TileLayer({
          url: 'https://services.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer',
        }),
      ],
    });
  }
  // Enterprise Light Gray Canvas (Default)
  return new Basemap({
    id: 'esri-gray-light',
    title: 'Esri Light Gray Canvas',
    baseLayers: [
      new TileLayer({
        url: 'https://services.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer',
      }),
    ],
    referenceLayers: [
      new TileLayer({
        url: 'https://services.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer',
      }),
    ],
  });
}

function hexToRgba(hex: string, alpha = 1): [number, number, number, number] {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) || 0;
  const g = parseInt(clean.slice(2, 4), 16) || 0;
  const b = parseInt(clean.slice(4, 6), 16) || 0;
  return [r, g, b, alpha];
}

function toLngLat(pt: [number, number]): [number, number] {
  return [pt[1], pt[0]];
}

function isAssetVisibleAtZoom(asset: TelecomAsset, zoom: number, showAllZoom: boolean): boolean {
  if (showAllZoom) return true;
  if (
    asset.assetType === 'Data Center' ||
    asset.assetType === 'POP' ||
    asset.assetType === 'Backbone Route' ||
    asset.assetType === 'DWDM Route' ||
    asset.assetType === 'Aggregation Site' ||
    asset.assetType === 'Transit Node' ||
    asset.assetType === 'Coverage Area'
  ) {
    return true;
  }
  if (zoom >= 8) {
    if (
      asset.assetType === 'OLT' ||
      asset.assetType === 'FDH' ||
      asset.assetType === 'Fiber Route' ||
      asset.assetType === 'Duct Route' ||
      asset.assetType === 'Utility Corridor' ||
      asset.assetType === 'Coverage Gap' ||
      asset.assetType === 'Technical Site'
    ) {
      return true;
    }
  }
  if (zoom >= 10) return true;
  return false;
}

function calculatePolygonAreaKm2(coords: [number, number][]): number {
  if (coords.length < 3) return 0;
  const latFactor = 110.574;
  const lngFactor = 111.32 * Math.cos((23.5 * Math.PI) / 180);
  let area = 0;
  for (let i = 0; i < coords.length; i++) {
    const j = (i + 1) % coords.length;
    const x1 = coords[i][1] * lngFactor;
    const y1 = coords[i][0] * latFactor;
    const x2 = coords[j][1] * lngFactor;
    const y2 = coords[j][0] * latFactor;
    area += x1 * y2 - x2 * y1;
  }
  return Math.abs(area) / 2;
}

function getPointSymbolStyle(asset: TelecomAsset, isSelected: boolean, isHighlighted: boolean): SimpleMarkerSymbol {
  let color = '#009CA6';
  let size = 11;
  let style: 'circle' | 'square' | 'diamond' = 'circle';

  switch (asset.assetType) {
    case 'Data Center':
      color = '#12172B';
      size = 15;
      style = 'square';
      break;
    case 'POP':
      color = '#74158C';
      size = 14;
      style = 'square';
      break;
    case 'Aggregation Site':
    case 'Transit Node':
      color = '#4338CA';
      size = 12;
      style = 'diamond';
      break;
    case 'Technical Site':
      color = '#6D28D9';
      size = 12;
      style = 'square';
      break;
    case 'OLT':
      color = '#2563EB';
      size = 12;
      style = 'square';
      break;
    case 'FDH':
      color = '#D97706';
      size = 12;
      style = 'square';
      break;
    case 'Splitter':
      color = '#9333EA';
      size = 10;
      style = 'diamond';
      break;
    case 'NAP':
      color = '#009CA6';
      size = 10;
      style = 'circle';
      break;
    case 'Chamber':
      color = '#64748B';
      size = 7;
      break;
    case 'Manhole':
      color = '#334155';
      size = 7;
      break;
    case 'Handhole':
      color = '#94A3B8';
      size = 6;
      break;
    case 'Customer Building':
      color = '#0F766E';
      size = 9;
      style = 'square';
      break;
  }

  const unverified = asset.verificationStatus === 'Unverified' || asset.verificationStatus === 'Needs Correction';

  return new SimpleMarkerSymbol({
    style,
    size: isSelected ? size + 5 : isHighlighted ? size + 3 : size,
    color: hexToRgba(color, 0.96),
    outline: {
      color: isSelected
        ? hexToRgba('#AD008B', 1)
        : unverified
        ? hexToRgba('#F59E0B', 1)
        : [255, 255, 255, 1],
      width: isSelected ? 3 : unverified ? 2.2 : 1.75,
    },
  });
}

export const OmanGisMap: React.FC<OmanGisMapProps> = ({
  assets,
  layers,
  selectedAssetId,
  highlightAssetIds = [],
  traceEdges = [],
  customPolylines = [],
  customPolygons = [],
  bufferCircles = [],
  showGovernorateBoundaries = false,
  showHeatCircles = [],
  basemap = 'light',
  view3D = false,
  interactionMode = 'pan',
  center = OMAN_CENTER,
  zoom = OMAN_DEFAULT_ZOOM,
  flyTo,
  showAllZoom = false,
  showLegend = true,
  heightClass = 'h-full',
  onSelectAsset,
  onSelectGovernorate,
  onMapClickCoord,
  onDrawComplete,
  onZoomChange,
  mapRefOut,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapObjRef = useRef<ArcGISMap | null>(null);
  const viewRef = useRef<MapView | SceneView | null>(null);
  const overlayLayerRef = useRef<GraphicsLayer | null>(null);
  const featureLayerRef = useRef<GraphicsLayer | null>(null);
  const drawLayerRef = useRef<GraphicsLayer | null>(null);

  const [currentZoom, setCurrentZoom] = useState<number>(zoom);
  const [legendExpanded, setLegendExpanded] = useState(false);
  const [draftPoints, setDraftPoints] = useState<[number, number][]>([]);
  const [measureLabel, setMeasureLabel] = useState<string | null>(null);
  const [hoverInfo, setHoverInfo] = useState<{ x: number; y: number; title: string; subtitle: string } | null>(null);

  // Latest callbacks refs to avoid recreating view on prop changes
  const callbacksRef = useRef({
    onSelectAsset,
    onSelectGovernorate,
    onMapClickCoord,
    onDrawComplete,
    onZoomChange,
    interactionMode,
  });
  callbacksRef.current = {
    onSelectAsset,
    onSelectGovernorate,
    onMapClickCoord,
    onDrawComplete,
    onZoomChange,
    interactionMode,
  };

  // Initialize ArcGIS Map & View (supports switching between 2D MapView & 3D SceneView)
  useEffect(() => {
    if (!containerRef.current) return;

    const prevCenter: [number, number] = viewRef.current?.center
      ? [viewRef.current.center.latitude ?? center[0], viewRef.current.center.longitude ?? center[1]]
      : center;
    const prevZoom = viewRef.current ? Math.round(viewRef.current.zoom) : zoom;

    const overlayLayer = new GraphicsLayer({ id: 'awasr-overlays' });
    const featureLayer = new GraphicsLayer({ id: 'awasr-telecom-features' });
    const drawLayer = new GraphicsLayer({ id: 'awasr-sketch-draw' });

    const map = new ArcGISMap({
      basemap: createArcGISBasemap(basemap),
      layers: [overlayLayer, featureLayer, drawLayer],
    });

    const view = view3D
      ? new SceneView({
          container: containerRef.current,
          map,
          camera: {
            position: {
              longitude: prevCenter[1],
              latitude: prevCenter[0] - 0.85,
              z: prevZoom <= 7 ? 380000 : prevZoom <= 10 ? 48000 : 12000,
            },
            tilt: 48,
            heading: 0,
          },
          popupEnabled: false,
        })
      : new MapView({
          container: containerRef.current,
          map,
          center: [prevCenter[1], prevCenter[0]],
          zoom: prevZoom,
          popupEnabled: false,
        });

    view.ui.move('zoom', 'top-right');
    if (view instanceof MapView) {
      const scaleBar = new ScaleBar({ view, unit: 'metric' });
      view.ui.add(scaleBar, 'bottom-left');
    }

    mapObjRef.current = map;
    viewRef.current = view;
    overlayLayerRef.current = overlayLayer;
    featureLayerRef.current = featureLayer;
    drawLayerRef.current = drawLayer;

    if (mapRefOut) {
      mapRefOut.current = {
        zoomIn: () => {
          const z = Math.min(19, Math.round((view.zoom || 6) + 1));
          view.goTo({ zoom: z }, { duration: 250 }).catch(() => {});
        },
        zoomOut: () => {
          const z = Math.max(4, Math.round((view.zoom || 6) - 1));
          view.goTo({ zoom: z }, { duration: 250 }).catch(() => {});
        },
        getCenter: () => [
          view.center?.latitude ?? OMAN_CENTER[0],
          view.center?.longitude ?? OMAN_CENTER[1],
        ],
        getZoom: () => Math.round(view.zoom || 6),
        goTo: (c, z) => {
          view.goTo({ center: [c[1], c[0]], zoom: z }, { duration: 600 }).catch(() => {});
        },
      };
    }

    const zoomHandle = reactiveUtils.watch(
      () => Math.round(view.zoom),
      (z) => {
        if (typeof z === 'number' && !Number.isNaN(z)) {
          setCurrentZoom(z);
          callbacksRef.current.onZoomChange?.(z);
        }
      }
    );

    const clickHandle = view.on('click', async (event) => {
      const { interactionMode: activeMode, onMapClickCoord: clickCb, onDrawComplete: drawCb, onSelectAsset: assetCb, onSelectGovernorate: govCb } =
        callbacksRef.current;

      const pt = event.mapPoint;
      if (pt && typeof pt.latitude === 'number' && typeof pt.longitude === 'number') {
        const coord: [number, number] = [Number(pt.latitude.toFixed(5)), Number(pt.longitude.toFixed(5))];
        clickCb?.(coord[0], coord[1]);

        if (activeMode === 'draw-point') {
          drawCb?.('point', [coord], 0);
          setDraftPoints([coord]);
          return;
        }
        if (
          activeMode === 'draw-line' ||
          activeMode === 'draw-polygon' ||
          activeMode === 'measure-distance' ||
          activeMode === 'measure-area'
        ) {
          setDraftPoints((prev) => {
            const next = [...prev, coord];
            if (activeMode === 'measure-distance' && next.length >= 2) {
              let totalM = 0;
              for (let i = 0; i < next.length - 1; i++) totalM += distanceMeters(next[i], next[i + 1]);
              setMeasureLabel(`Distance: ${(totalM / 1000).toFixed(2)} km (${Math.round(totalM)} m)`);
            } else if (activeMode === 'measure-area' && next.length >= 3) {
              const areaKm2 = calculatePolygonAreaKm2(next);
              setMeasureLabel(`Area: ${areaKm2.toFixed(3)} km² (${(areaKm2 * 100).toFixed(1)} ha)`);
            }
            return next;
          });
          return;
        }
      }

      try {
        const hit = await view.hitTest(event);
        const graphicHit = hit.results.find(
          (r) => r.type === 'graphic' && r.graphic?.attributes?.__kind
        );
        if (graphicHit && graphicHit.type === 'graphic') {
          const attrs = graphicHit.graphic.attributes;
          if (attrs.__kind === 'asset' && attrs.__asset) {
            assetCb?.(attrs.__asset as TelecomAsset);
          } else if (attrs.__kind === 'governorate' && attrs.__gov) {
            const gov = attrs.__gov;
            view.goTo({ center: [gov.center[1], gov.center[0]], zoom: gov.zoom }, { duration: 650 }).catch(() => {});
            govCb?.(gov.name);
          }
        }
      } catch {
        // Ignore hitTest cancellation during view updates
      }
    });

    const dblClickHandle = view.on('double-click', (event) => {
      const { interactionMode: activeMode, onDrawComplete: drawCb } = callbacksRef.current;
      if (
        activeMode === 'draw-line' ||
        activeMode === 'draw-polygon' ||
        activeMode === 'measure-distance' ||
        activeMode === 'measure-area'
      ) {
        event.stopPropagation();
        setDraftPoints((prev) => {
          if (prev.length < 2) return prev;
          if (activeMode === 'draw-line' || activeMode === 'measure-distance') {
            let totalM = 0;
            for (let i = 0; i < prev.length - 1; i++) totalM += distanceMeters(prev[i], prev[i + 1]);
            drawCb?.(
              activeMode === 'measure-distance' ? 'measure-distance' : 'line',
              prev,
              Number((totalM / 1000).toFixed(2))
            );
          } else if (prev.length >= 3) {
            const areaKm2 = calculatePolygonAreaKm2(prev);
            drawCb?.(
              activeMode === 'measure-area' ? 'measure-area' : 'polygon',
              prev,
              Number(areaKm2.toFixed(3))
            );
          }
          return prev;
        });
      }
    });

    const moveHandle = view.on('pointer-move', async (event) => {
      try {
        const hit = await view.hitTest(event);
        const graphicHit = hit.results.find(
          (r) => r.type === 'graphic' && r.graphic?.attributes?.__tooltipTitle
        );
        if (graphicHit && graphicHit.type === 'graphic') {
          if (containerRef.current) containerRef.current.style.cursor = 'pointer';
          setHoverInfo({
            x: event.x,
            y: event.y,
            title: graphicHit.graphic.attributes.__tooltipTitle,
            subtitle: graphicHit.graphic.attributes.__tooltipSub || '',
          });
        } else {
          if (containerRef.current) containerRef.current.style.cursor = '';
          setHoverInfo(null);
        }
      } catch {
        setHoverInfo(null);
      }
    });

    return () => {
      zoomHandle.remove();
      clickHandle.remove();
      dblClickHandle.remove();
      moveHandle.remove();
      view.destroy();
      viewRef.current = null;
      mapObjRef.current = null;
      if (mapRefOut) mapRefOut.current = null;
    };
  }, [view3D]);

  // Switch basemap dynamically without destroying view
  useEffect(() => {
    if (!mapObjRef.current) return;
    mapObjRef.current.basemap = createArcGISBasemap(basemap);
  }, [basemap]);

  // Smooth flyTo animation
  useEffect(() => {
    const view = viewRef.current;
    if (!view || !flyTo) return;
    view
      .goTo(
        {
          center: [flyTo.center[1], flyTo.center[0]],
          zoom: flyTo.zoom,
        },
        { duration: 700, easing: 'ease-in-out' }
      )
      .catch(() => {});
  }, [flyTo?.center[0], flyTo?.center[1], flyTo?.zoom, flyTo?.key]);

  // Reset draft points when interaction mode changes
  useEffect(() => {
    setDraftPoints([]);
    setMeasureLabel(null);
  }, [interactionMode]);

  // Render draft drawing geometry in ArcGIS GraphicsLayer
  useEffect(() => {
    const drawLayer = drawLayerRef.current;
    if (!drawLayer) return;
    drawLayer.removeAll();
    if (!draftPoints.length) return;

    draftPoints.forEach((pt) => {
      drawLayer.add(
        new Graphic({
          geometry: new Point({ longitude: pt[1], latitude: pt[0] }),
          symbol: new SimpleMarkerSymbol({
            style: 'circle',
            size: 8,
            color: [255, 255, 255, 1],
            outline: { color: [173, 0, 139, 1], width: 2 },
          }),
        })
      );
    });

    if (
      (interactionMode === 'draw-line' || interactionMode === 'measure-distance') &&
      draftPoints.length >= 2
    ) {
      drawLayer.add(
        new Graphic({
          geometry: new Polyline({ paths: [draftPoints.map(toLngLat)] }),
          symbol: new SimpleLineSymbol({ color: [173, 0, 139, 1], width: 3, style: 'dash' }),
        })
      );
    }

    if (
      (interactionMode === 'draw-polygon' || interactionMode === 'measure-area') &&
      draftPoints.length >= 3
    ) {
      drawLayer.add(
        new Graphic({
          geometry: new Polygon({ rings: [[...draftPoints.map(toLngLat), toLngLat(draftPoints[0])]] }),
          symbol: new SimpleFillSymbol({
            color: [173, 0, 139, 0.16],
            outline: { color: [173, 0, 139, 1], width: 2 },
          }),
        })
      );
    }
  }, [draftPoints, interactionMode]);

  // Render GIS Assets & Overlays into ArcGIS GraphicsLayers
  useEffect(() => {
    const featureLayer = featureLayerRef.current;
    const overlayLayer = overlayLayerRef.current;
    if (!featureLayer || !overlayLayer) return;

    featureLayer.removeAll();
    overlayLayer.removeAll();

    // 1. Governorate Boundaries
    if (showGovernorateBoundaries) {
      GOVERNORATES.forEach((gov) => {
        overlayLayer.add(
          new Graphic({
            geometry: new Polygon({
              rings: [[...gov.boundsPolygon.map(toLngLat), toLngLat(gov.boundsPolygon[0])]],
            }),
            symbol: new SimpleFillSymbol({
              color: hexToRgba('#009CA6', 0.06),
              outline: { color: hexToRgba('#74158C', 0.55), width: 1.3, style: 'dash' },
            }),
            attributes: {
              __kind: 'governorate',
              __gov: gov,
              __tooltipTitle: `${gov.name} Governorate`,
              __tooltipSub: `${gov.totalFiberKm} km fiber • ${gov.pops} POPs • ${gov.connectedPremises.toLocaleString()} connected`,
            },
          })
        );
      });
    }

    // 2. Heat Circles (Geodesic ArcGIS Circle)
    showHeatCircles.forEach((hc) => {
      const hex = hc.intensity > 0.75 ? '#DC2626' : hc.intensity > 0.5 ? '#D97706' : '#009CA6';
      overlayLayer.add(
        new Graphic({
          geometry: new Circle({
            center: new Point({ longitude: hc.center[1], latitude: hc.center[0] }),
            radius: hc.radius,
            radiusUnit: 'meters',
          }),
          symbol: new SimpleFillSymbol({
            color: hexToRgba(hex, 0.22 + hc.intensity * 0.22),
            outline: { color: hexToRgba(hex, 0.85), width: 1.2 },
          }),
          attributes: {
            __tooltipTitle: hc.label,
            __tooltipSub: 'Spatial Analytics Overlay',
          },
        })
      );
    });

    // 3. Buffer Circles
    bufferCircles.forEach((b) => {
      const col = b.color || '#AD008B';
      overlayLayer.add(
        new Graphic({
          geometry: new Circle({
            center: new Point({ longitude: b.center[1], latitude: b.center[0] }),
            radius: b.radiusMeters,
            radiusUnit: 'meters',
          }),
          symbol: new SimpleFillSymbol({
            color: hexToRgba(col, 0.1),
            outline: { color: hexToRgba(col, 0.9), width: 1.8, style: 'dash' },
          }),
        })
      );
    });

    // 4. Custom Polygons
    customPolygons.forEach((cp) => {
      overlayLayer.add(
        new Graphic({
          geometry: new Polygon({
            rings: [[...cp.polygon.map(toLngLat), toLngLat(cp.polygon[0])]],
          }),
          symbol: new SimpleFillSymbol({
            color: hexToRgba(cp.color, cp.fillOpacity ?? 0.22),
            outline: { color: hexToRgba(cp.color, 0.95), width: 2, style: cp.dashed ? 'dash' : 'solid' },
          }),
          attributes: cp.label
            ? { __tooltipTitle: cp.label, __tooltipSub: 'Planning Area Overlay' }
            : undefined,
        })
      );
    });

    // 5. Custom Polylines (Route Selection Alternatives)
    customPolylines.forEach((cl) => {
      overlayLayer.add(
        new Graphic({
          geometry: new Polyline({ paths: [cl.path.map(toLngLat)] }),
          symbol: new SimpleLineSymbol({
            color: hexToRgba(cl.color, 0.92),
            width: cl.weight ?? 4,
            style: cl.dashed ? 'dash' : 'solid',
          }),
          attributes: cl.label
            ? { __tooltipTitle: cl.label, __tooltipSub: 'Corridor Route Option' }
            : undefined,
        })
      );
    });

    // 6. Telecom Assets (Layer & Scale Visibility)
    const getLayerForAsset = (asset: TelecomAsset): GISLayerConfig | undefined =>
      layers?.find((l) => l.assetTypes.includes(asset.assetType));
    const highlightSet = new Set(highlightAssetIds);

    const visibleAssets = assets.filter((asset) => {
      const lyr = getLayerForAsset(asset);
      if (lyr && !lyr.visible) return false;
      if (asset.id === selectedAssetId || highlightSet.has(asset.id)) return true;
      return isAssetVisibleAtZoom(asset, currentZoom, showAllZoom);
    });

    // Polygons first
    visibleAssets
      .filter((a) => a.geometryType === 'Polygon' && a.polygon)
      .forEach((asset) => {
        const isSelected = asset.id === selectedAssetId;
        const isGap = asset.assetType === 'Coverage Gap';
        const color = isGap ? '#D97706' : '#009CA6';
        const lyr = getLayerForAsset(asset);

        featureLayer.add(
          new Graphic({
            geometry: new Polygon({
              rings: [[...asset.polygon!.map(toLngLat), toLngLat(asset.polygon![0])]],
            }),
            symbol: new SimpleFillSymbol({
              color: hexToRgba(color, lyr?.opacity ?? (isGap ? 0.28 : 0.22)),
              outline: {
                color: hexToRgba(isSelected ? '#AD008B' : color, 0.95),
                width: isSelected ? 3 : 1.5,
                style: isGap ? 'dash' : 'solid',
              },
            }),
            attributes: {
              __kind: 'asset',
              __asset: asset,
              __tooltipTitle: `${asset.id} • ${asset.assetType}`,
              __tooltipSub: `${asset.name} (${asset.wilayat})`,
            },
          })
        );
      });

    // Polylines
    visibleAssets
      .filter((a) => a.geometryType === 'LineString' && a.path)
      .forEach((asset) => {
        const isSelected = asset.id === selectedAssetId;
        const isHighlighted = highlightSet.has(asset.id);
        const lyr = getLayerForAsset(asset);

        let color = '#009CA6';
        let width = 2.8;
        let style: 'solid' | 'dash' = 'solid';

        if (asset.assetType === 'Backbone Route') {
          color = '#74158C';
          width = 3.8;
        } else if (asset.assetType === 'DWDM Route') {
          color = '#2563EB';
          width = 3;
        } else if (asset.assetType === 'Duct Route' || asset.assetType === 'Utility Corridor') {
          color = '#64748B';
          width = 2.3;
          style = 'dash';
        } else if (asset.operationalStatus === 'Planned') {
          color = '#AD008B';
          width = 3.2;
          style = 'dash';
        }

        const polylineGeom = new Polyline({ paths: [asset.path!.map(toLngLat)] });

        if (isSelected || isHighlighted) {
          featureLayer.add(
            new Graphic({
              geometry: polylineGeom,
              symbol: new SimpleLineSymbol({
                color: hexToRgba('#AD008B', 0.35),
                width: width + 6,
                style: 'solid',
              }),
            })
          );
        }

        featureLayer.add(
          new Graphic({
            geometry: polylineGeom,
            symbol: new SimpleLineSymbol({
              color: hexToRgba(color, lyr?.opacity ?? 0.92),
              width: isSelected ? width + 1.5 : width,
              style,
            }),
            attributes: {
              __kind: 'asset',
              __asset: asset,
              __tooltipTitle: `${asset.id} • ${asset.assetType}`,
              __tooltipSub: `${asset.name}${asset.lengthKm ? ` • ${asset.lengthKm} km` : ''}`,
            },
          })
        );
      });

    // Trace Overlay Edges
    traceEdges.forEach((edge) => {
      overlayLayer.add(
        new Graphic({
          geometry: new Polyline({ paths: [edge.map(toLngLat)] }),
          symbol: new SimpleLineSymbol({
            color: hexToRgba('#AD008B', 0.9),
            width: 4.5,
            style: 'dash-dot',
          }),
        })
      );
    });

    // Points
    visibleAssets
      .filter((a) => a.geometryType === 'Point' && a.point)
      .forEach((asset) => {
        const isSelected = asset.id === selectedAssetId;
        const isHighlighted = highlightSet.has(asset.id);
        const ptGeom = new Point({ longitude: asset.point![1], latitude: asset.point![0] });

        if (isSelected || isHighlighted) {
          featureLayer.add(
            new Graphic({
              geometry: ptGeom,
              symbol: new SimpleMarkerSymbol({
                style: 'circle',
                size: 24,
                color: hexToRgba(isSelected ? '#AD008B' : '#009CA6', 0.2),
                outline: { color: hexToRgba(isSelected ? '#AD008B' : '#009CA6', 0.6), width: 1.5 },
              }),
            })
          );
        }

        featureLayer.add(
          new Graphic({
            geometry: ptGeom,
            symbol: getPointSymbolStyle(asset, isSelected, isHighlighted),
            attributes: {
              __kind: 'asset',
              __asset: asset,
              __tooltipTitle: `${asset.id} • ${asset.assetType}`,
              __tooltipSub: `${asset.name} (${asset.wilayat} • ${asset.verificationStatus})`,
            },
          })
        );

        // Crisp asset label at street zoom or for core POPs
        if (currentZoom >= 12 || isSelected || asset.assetType === 'Data Center') {
          featureLayer.add(
            new Graphic({
              geometry: ptGeom,
              symbol: new TextSymbol({
                text: asset.id,
                color: [17, 24, 39, 0.95],
                haloColor: [255, 255, 255, 0.95],
                haloSize: 1.5,
                yoffset: -14,
                font: { size: 9, weight: 'bold', family: 'Inter, sans-serif' },
              }),
            })
          );
        }
      });

    // Nationwide Governorate Cluster Badges when zoomed out
    if (currentZoom <= 7 && !showAllZoom) {
      GOVERNORATES.forEach((gov) => {
        overlayLayer.add(
          new Graphic({
            geometry: new Point({ longitude: gov.center[1], latitude: gov.center[0] + 0.18 }),
            symbol: new TextSymbol({
              text: `${gov.name} (${gov.pops} POPs)`,
              color: [255, 255, 255, 1],
              backgroundColor: [18, 23, 43, 0.86],
              borderLineColor: [0, 156, 166, 0.8],
              borderLineSize: 1,
              font: { size: 9.5, weight: 'bold', family: 'Plus Jakarta Sans, sans-serif' },
            }),
            attributes: {
              __kind: 'governorate',
              __gov: gov,
              __tooltipTitle: `${gov.name} Governorate`,
              __tooltipSub: `Click to zoom • ${gov.connectedPremises.toLocaleString()} connected`,
            },
          })
        );
      });
    }
  }, [
    assets,
    layers,
    selectedAssetId,
    highlightAssetIds,
    traceEdges,
    customPolylines,
    customPolygons,
    bufferCircles,
    showGovernorateBoundaries,
    showHeatCircles,
    currentZoom,
    showAllZoom,
    view3D,
  ]);

  const cursorClass =
    interactionMode === 'pan'
      ? ''
      : interactionMode === 'identify'
      ? 'cursor-help'
      : 'cursor-crosshair';

  return (
    <div className={`relative w-full ${heightClass} overflow-hidden bg-[#E8EEF5] ${cursorClass}`}>
      <div ref={containerRef} className="w-full h-full" />

      {/* ArcGIS Interactive Hover Tooltip */}
      {hoverInfo && (
        <div
          className="pointer-events-none absolute z-[550] bg-[#0F172A]/95 backdrop-blur-xl text-white px-3 py-2 rounded-xl shadow-2xl border border-white/25 text-[11.5px] max-w-[260px]"
          style={{
            left: Math.min(hoverInfo.x + 14, Math.max(12, (containerRef.current?.clientWidth || 700) - 270)),
            top: Math.max(hoverInfo.y - 46, 10),
          }}
        >
          <div className="font-bold text-[#38BDF8] leading-snug">{hoverInfo.title}</div>
          {hoverInfo.subtitle && (
            <div className="text-slate-100 mt-0.5 leading-snug line-clamp-2">{hoverInfo.subtitle}</div>
          )}
        </div>
      )}

      {/* Active Drawing / Measurement HUD */}
      {(interactionMode !== 'pan' || measureLabel) && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-[500] bg-[#12172B]/90 backdrop-blur-xl text-white text-xs px-3.5 py-1.5 rounded-full shadow-2xl flex items-center gap-2.5 border border-white/20">
          <span className="font-bold text-[#00E5F2] uppercase tracking-wider text-[10px]">
            {interactionMode.replace('-', ' ')}
          </span>
          <span>
            {measureLabel ||
              (interactionMode === 'draw-point'
                ? 'Click ArcGIS map to place feature'
                : interactionMode === 'identify'
                ? 'Click any feature to inspect'
                : 'Click vertices; double-click to finish')}
          </span>
          {draftPoints.length > 0 && (
            <button
              onClick={() => {
                setDraftPoints([]);
                setMeasureLabel(null);
              }}
              className="px-2 py-0.5 rounded-full bg-white/15 hover:bg-white/25 text-[10px]"
            >
              Clear
            </button>
          )}
        </div>
      )}

      {/* Scale-Dependent Zoom Indicator */}
      <div className="absolute bottom-9 left-2.5 z-[500] bg-white/75 backdrop-blur-xl border border-white/85 rounded-xl px-3 py-1 text-[11px] text-slate-700 shadow-sm flex items-center gap-2">
        <span className="font-bold text-[#74158C]">ArcGIS {view3D ? '3D Scene' : '2D Map'}</span>
        <span className="text-slate-300">|</span>
        <span className="font-semibold text-[#111827]">Zoom {currentZoom}</span>
        <span className="text-slate-300 hidden sm:inline">|</span>
        <span className="hidden sm:inline">
          {currentZoom <= 7
            ? 'Nationwide Backbone & POPs'
            : currentZoom <= 9
            ? 'Regional OLTs, FDHs & Fiber'
            : 'Street-Level NAPs, Splitters & Chambers'}
        </span>
      </div>

      {/* Collapsible Map Legend */}
      {showLegend && (
        <div className="absolute bottom-7 right-2.5 z-[500]">
          {!legendExpanded ? (
            <button
              onClick={() => setLegendExpanded(true)}
              className="bg-white/75 backdrop-blur-xl border border-white/85 rounded-xl px-3 py-1 text-[11px] font-semibold text-[#0F172A] shadow-sm hover:bg-white/90 transition-colors"
            >
              Map Legend
            </button>
          ) : (
            <div className="bg-white/90 backdrop-blur-2xl border border-white/90 rounded-2xl p-3.5 shadow-elevated w-60 text-[11px]">
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-[#111827] uppercase tracking-wider text-[10.5px]">
                  Network Symbology
                </span>
                <button
                  onClick={() => setLegendExpanded(false)}
                  className="text-slate-400 hover:text-slate-700 font-semibold"
                >
                  Hide
                </button>
              </div>
              <div className="grid grid-cols-1 gap-1.5 text-slate-700">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-[3px] bg-[#74158C] inline-block" /> Backbone Route
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-5 h-[2.5px] bg-[#009CA6] inline-block" /> Access Fiber Route
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-5 border-t-2 border-dashed border-[#AD008B] inline-block" /> Planned Fiber Route
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-5 h-[2.5px] bg-[#2563EB] inline-block" /> DWDM Transport
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-5 border-t-2 border-dashed border-slate-500 inline-block" /> Duct / Corridor
                </div>
                <div className="grid grid-cols-2 gap-1 pt-1 border-t border-slate-100">
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-sm bg-[#74158C] inline-block" /> POP
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-sm bg-[#2563EB] inline-block" /> OLT
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-sm bg-[#D97706] inline-block" /> FDH
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-[#009CA6] inline-block" /> NAP
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rotate-45 bg-[#9333EA] inline-block" /> Splitter
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" /> Unverified
                  </span>
                </div>
                <div className="flex items-center gap-3 pt-1 border-t border-slate-100">
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 bg-[#009CA6]/30 border border-[#009CA6] inline-block" /> Coverage
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 bg-[#D97706]/30 border border-dashed border-[#D97706] inline-block" /> Gap
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
