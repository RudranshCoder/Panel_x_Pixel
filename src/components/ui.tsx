"use client";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cva, type VariantProps } from "class-variance-authority";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { X } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";

export function cn(...values: Parameters<typeof clsx>) { return twMerge(clsx(values)); }
const buttonVariants = cva("button", { variants: { variant: { primary: "button-primary", outline: "button-outline", ghost: "button-ghost" } }, defaultVariants: { variant: "outline" } });
export function Button({ className, variant, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants>) {
  return <button className={cn(buttonVariants({ variant }), className)} {...props}/>;
}
export function Dialog({ open, onOpenChange, title, children }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; children: ReactNode }) {
  return <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
    <DialogPrimitive.Portal><DialogPrimitive.Overlay className="sheet-veil"/>
      <DialogPrimitive.Content className="sheet">
        <DialogPrimitive.Title className="sheet-title">{title}</DialogPrimitive.Title>
        <DialogPrimitive.Description className="sr-only">Edit your local demo collection.</DialogPrimitive.Description>
        <DialogPrimitive.Close className="sheet-close" aria-label="Close"><X size={18}/></DialogPrimitive.Close>
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  </DialogPrimitive.Root>;
}
