import { useState } from "react";
import { Download } from "lucide-react";
import { download } from "./client";
import { readLocalAsset } from "./media-cache";
import { L, useLocale } from "./locale";

export type SourceFile = { assetId?: string; filename: string };

export function MediaSourceDownloads({
  files,
  scope,
}: {
  files: SourceFile[];
  scope: string;
}) {
  const { t } = useLocale();
  const [notice, setNotice] = useState("");
  const uniqueFiles = [
    ...new Map(
      files
        .filter((file) => file.filename)
        .map((file) => [file.assetId ?? file.filename, file]),
    ).values(),
  ];
  if (!uniqueFiles.length) return null;
  async function getFile(file: SourceFile) {
    setNotice("");
    try {
      const asset = file.assetId
        ? await readLocalAsset(scope, file.assetId)
        : null;
      if (asset) {
        download(asset.name, asset.blob);
        return;
      }
    } catch {}
    setNotice(
      t(
        L(
          "Файл недоступен на этом устройстве. Найдите оригинал и привяжите его снова.",
          "The file is unavailable on this device. Find the original and relink it.",
          "Файл бұл құрылғыда жоқ. Түпнұсқасын тауып, қайта байланыстырыңыз.",
        ),
      ),
    );
  }
  return (
    <details className="mb-3 rounded-lg border p-2 text-sm">
      <summary className="cursor-pointer">
        {t(
          L(
            "Скачать исходники проекта",
            "Download project sources",
            "Жоба түпнұсқаларын жүктеу",
          ),
        )}
      </summary>
      <p className="my-2 text-muted-foreground">
        {t(
          L(
            "На другом устройстве откройте тот же проект и привяжите эти файлы.",
            "Open the same project on the other device and relink these files.",
            "Басқа құрылғыда осы жобаны ашып, осы файлдарды қайта байланыстырыңыз.",
          ),
        )}
      </p>
      <ul className="grid gap-1">
        {uniqueFiles.map((file) => (
          <li key={file.assetId ?? file.filename}>
            <button
              type="button"
              className="cs-action max-w-full"
              onClick={() => void getFile(file)}
            >
              <Download size={14} />{" "}
              <span className="truncate">{file.filename}</span>
            </button>
          </li>
        ))}
      </ul>
      {notice && (
        <p role="status" className="mt-2">
          {notice}
        </p>
      )}
    </details>
  );
}
