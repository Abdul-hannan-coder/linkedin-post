"use client";

import { cn } from "@/lib/utils";

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Optional fixed height (e.g. "16px", "2rem") */
  height?: string;
  /** Optional fixed width (e.g. "60%", "120px") */
  width?: string;
  /** Rounded style: default, sm, md, lg, full */
  rounded?: "default" | "sm" | "md" | "lg" | "full" | "none";
}

const roundedClass = {
  default: "rounded",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  full: "rounded-full",
  none: "",
};

export function Skeleton({
  className,
  height,
  width,
  rounded = "default",
  style,
  ...props
}: SkeletonProps) {
  return (
    <div
      className={cn("shimmer", roundedClass[rounded], className)}
      style={{
        ...style,
        height: height ?? style?.height,
        width: width ?? style?.width,
      }}
      {...props}
    />
  );
}
