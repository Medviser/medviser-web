"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Download,
  FileBraces,
  FileSpreadsheet,
  Plus,
  Search,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { FileFormat } from "@/lib/import-export/export";

interface HeadingActionsProps {
  href?: string;
  onCreate?: () => void;

  search?: string;
  onSearchChange?: (value: string) => void;

  resultCount?: number;
  cols?: readonly string[];

  onExport?: (
    type: FileFormat,
    cols?: readonly string[],
  ) => void | Promise<void>;

  onImport?: (
    file: File,
    type: FileFormat,
    cols?: readonly string[],
  ) => void | Promise<void>;

  placeholder?: string;
}

export default function HeadingActions({
  href,
  onCreate,
  search = "",
  onSearchChange,
  resultCount,
  cols,
  onExport,
  onImport,
  placeholder = "Որոնում",
}: HeadingActionsProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const canCreate = Boolean(href?.trim()) || Boolean(onCreate);

  async function handleExport(type: FileFormat) {
    if (!onExport || isProcessing) return;

    setIsProcessing(true);

    try {
      await onExport(type, cols);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Չհաջողվեց արտածել տվյալները։",
      );
    } finally {
      setIsProcessing(false);
    }
  }

  async function handleImport(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file || !onImport || isProcessing) return;

    const extension = file.name
      .split(".")
      .pop()
      ?.toLowerCase();

    if (extension !== "csv" && extension !== "json") {
      toast.error("Աջակցվում են միայն CSV և JSON ֆայլերը։");
      return;
    }

    setIsProcessing(true);

    try {
      await onImport(file, extension, cols);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Չհաջողվեց ներմուծել տվյալները։",
      );
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <div className="flex items-center justify-between gap-2">
      <InputGroup className="bg-background/50 max-w-lg">
        <InputGroupInput
          type="search"
          placeholder={placeholder}
          value={search}
          onChange={(event) =>
            onSearchChange?.(event.target.value)
          }
        />

        <InputGroupAddon>
          <Search />
        </InputGroupAddon>

        {typeof resultCount === "number" && (
          <InputGroupAddon align="inline-end">
            {resultCount} արդյունք
          </InputGroupAddon>
        )}
      </InputGroup>

      <div className="flex flex-wrap items-center gap-2">
        {canCreate &&
          (href?.trim() ? (
            <Button variant="outline" asChild>
              <Link href={href}>
                <Plus />
                Ստեղծել
              </Link>
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              onClick={onCreate}
            >
              <Plus />
              Ստեղծել
            </Button>
          ))}

        {(onImport || onExport) && (
          <>
          {onImport && (
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.json,text/csv,application/json"
              className="hidden"
              onChange={handleImport}
              aria-label="Ընտրել ներմուծվող ֆայլը"
            />
          )}
          <ButtonGroup>
            {onImport && (
              <Button
                type="button"
                size="icon"
                variant="outline"
                title="Ներմուծել"
                aria-label="Ներմուծել"
                disabled={isProcessing}
                onClick={() =>
                  fileInputRef.current?.click()
                }
              >
                <Upload />
              </Button>
            )}

            {onExport && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    title="Արտածել"
                    aria-label="Արտածել"
                    disabled={isProcessing}
                  >
                    <Download />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-full max-w-md">
                  <DropdownMenuItem
                    onSelect={() => void handleExport("json")}
                  >
                    <FileBraces className="text-muted-foreground"/>
                    Որպես JSON
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    onSelect={() => void handleExport("csv")}
                  >
                    <FileSpreadsheet className="text-muted-foreground"/>
                    Որպես CSV
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </ButtonGroup>
          </>
        )}
      </div>
    </div>
  );
}