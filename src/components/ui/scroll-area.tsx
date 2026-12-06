"use client";

import * as React from "react";
import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area";
import { cn } from "cn";

function ScrollArea({
  className,
  children,
  ...props
}: ScrollAreaPrimitive.Root.Props) {
  return (
    <ScrollAreaPrimitive.Root
      data-slot="scroll-area"
      className={cn("relative min-h-0 min-w-0 overflow-hidden", className)}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
        data-slot="scroll-area-viewport"
        className="size-full rounded-[inherit] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1"
      >
        <ScrollAreaPrimitive.Content
          data-slot="scroll-area-content"
          className="min-w-full"
        >
          {children}
        </ScrollAreaPrimitive.Content>
      </ScrollAreaPrimitive.Viewport>

      <ScrollBar />
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  );
}

function ScrollBar({
  className,
  orientation = "vertical",
  ...props
}: ScrollAreaPrimitive.Scrollbar.Props) {
  return (
    <ScrollAreaPrimitive.Scrollbar
      data-slot="scroll-area-scrollbar"
      data-orientation={orientation}
      orientation={orientation}
      className={cn(
        "pointer-events-none absolute z-10 flex touch-none select-none",
        "p-px opacity-0 transition-opacity",
        "data-[orientation=vertical]:top-0",
        "data-[orientation=vertical]:right-0",
        "data-[orientation=vertical]:bottom-0",
        "data-[orientation=vertical]:h-full",
        "data-[orientation=vertical]:w-2",
        "data-[orientation=horizontal]:right-0",
        "data-[orientation=horizontal]:bottom-0",
        "data-[orientation=horizontal]:left-0",
        "data-[orientation=horizontal]:h-2",
        "data-[orientation=horizontal]:w-full",
        "data-[orientation=horizontal]:flex-col",
        "data-has-overflow-y:pointer-events-auto",
        "data-has-overflow-y:opacity-100",
        "data-has-overflow-x:pointer-events-auto",
        "data-has-overflow-x:opacity-100",
        className,
      )}
      {...props}
    >
      <ScrollAreaPrimitive.Thumb
        data-slot="scroll-area-thumb"
        className={cn(
          "relative block rounded-full",
          "bg-muted-foreground/50",
          "transition-colors hover:bg-muted-foreground/75",
        )}
      />
    </ScrollAreaPrimitive.Scrollbar>
  );
}

export { ScrollArea, ScrollBar };