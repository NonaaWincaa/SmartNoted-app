import { useEffect, useRef, useState } from "react";
import styles from "./Cloud.module.css";

let pdfJsPromise = null;

const loadPdfJs = () => {
  if (!pdfJsPromise) {
    pdfJsPromise = Promise.all([
      import("pdfjs-dist"),
      import("pdfjs-dist/build/pdf.worker.min.mjs?url"),
    ]).then(([pdfjsLib, workerMod]) => {
      pdfjsLib.GlobalWorkerOptions.workerSrc = workerMod.default;
      return pdfjsLib;
    });
  }
  return pdfJsPromise;
};

const PdfThumbnail = ({ url, fallback, loadingLabel }) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [visible, setVisible] = useState(
    () => typeof IntersectionObserver === "undefined"
  );
  const [status, setStatus] = useState("idle"); // idle | loading | ready | error

  useEffect(() => {
    const el = containerRef.current;
    if (!el || visible || typeof IntersectionObserver === "undefined") {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "120px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [visible]);

  useEffect(() => {
    if (!visible || !url) return undefined;

    let cancelled = false;
    let loadingTask = null;
    let renderTask = null;
    let pdfDoc = null;

    const renderFirstPage = async () => {
      setStatus("loading");
      try {
        const pdfjsLib = await loadPdfJs();
        if (cancelled) return;

        loadingTask = pdfjsLib.getDocument({
          url,
          withCredentials: false,
        });
        pdfDoc = await loadingTask.promise;
        if (cancelled) return;

        const page = await pdfDoc.getPage(1);
        if (cancelled) return;

        const canvas = canvasRef.current;
        if (!canvas) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const containerWidth = containerRef.current?.clientWidth || 280;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const targetWidth = Math.max(containerWidth, 220) * dpr;
        const scale = targetWidth / baseViewport.width;
        const viewport = page.getViewport({ scale });

        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          throw new Error("Canvas 2D context unavailable");
        }

        renderTask = page.render({
          canvasContext: ctx,
          viewport,
        });
        await renderTask.promise;

        if (!cancelled) {
          setStatus("ready");
        }
      } catch {
        if (!cancelled) {
          setStatus("error");
        }
      } finally {
        if (pdfDoc) {
          pdfDoc.destroy().catch(() => {});
        }
      }
    };

    renderFirstPage();

    return () => {
      cancelled = true;
      if (renderTask && typeof renderTask.cancel === "function") {
        renderTask.cancel();
      }
      if (loadingTask && typeof loadingTask.destroy === "function") {
        loadingTask.destroy().catch(() => {});
      }
    };
  }, [visible, url]);

  if (!url || status === "error") {
    return fallback;
  }

  return (
    <div ref={containerRef} className={styles.pdfThumbWrap} aria-hidden="true">
      {status !== "ready" && (
        <div className={styles.thumbSkeleton} title={loadingLabel} />
      )}
      <canvas
        ref={canvasRef}
        className={`${styles.pdfCanvas} ${status === "ready" ? styles.pdfCanvasReady : styles.pdfCanvasHidden}`}
      />
    </div>
  );
};

export default PdfThumbnail;
