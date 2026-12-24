import { isValidElement, type ComponentPropsWithoutRef, type ReactNode } from "react";
import Link from "next/link";
import { Callout } from "@/components/writeups/Callout";
import { CodeBlock } from "@/components/writeups/CodeBlock";

function MdxLink({ href = "", children, ...props }: ComponentPropsWithoutRef<"a">) {
  const isExternal = /^https?:\/\//i.test(href);
  if (isExternal) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
        {children}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  if (href.startsWith("/")) {
    return (
      <Link href={href} {...props}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} {...props}>
      {children}
    </a>
  );
}

function findPreLanguage(node: ReactNode): string | undefined {
  if (Array.isArray(node)) {
    for (const child of node) {
      const language = findPreLanguage(child);
      if (language) return language;
    }
    return undefined;
  }
  if (!isValidElement(node)) return undefined;
  const props = node.props as Record<string, unknown>;
  const ownLanguage = props["data-language"];
  if (typeof ownLanguage === "string" && ownLanguage.length > 0) return ownLanguage;
  const children = props.children as ReactNode;
  return children ? findPreLanguage(children) : undefined;
}

function MdxFigure({
  children,
  ...props
}: ComponentPropsWithoutRef<"figure"> & { children?: ReactNode }) {
  const record = props as Record<string, unknown>;
  const isCodeFigure =
    "data-rehype-pretty-code-figure" in record ||
    props.className?.includes("code-frame") === true;

  if (isCodeFigure) {
    return <CodeBlock language={findPreLanguage(children)}>{children}</CodeBlock>;
  }

  return <figure {...props}>{children}</figure>;
}

function MdxImage({ alt = "", ...props }: ComponentPropsWithoutRef<"img">) {
  // MDX images can point at any remote diagram; a plain lazy image keeps the
  // renderer flexible without needing per-image dimensions.
  // eslint-disable-next-line @next/next/no-img-element
  return <img alt={alt} loading="lazy" decoding="async" {...props} />;
}

export const mdxComponents = {
  a: MdxLink,
  figure: MdxFigure,
  img: MdxImage,
  Callout,
};
