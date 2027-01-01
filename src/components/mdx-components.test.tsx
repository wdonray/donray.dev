import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { createMdxComponents } from "./mdx-components";

const components = createMdxComponents({
  scrollableTable: "Scrollable table",
  scrollableCode: "Scrollable code block",
});

describe("mdxComponents", () => {
  it("wraps tables in a focusable labelled scroll region with scoped headers", () => {
    const Table = components.table as React.ElementType;
    const Thead = components.thead as React.ElementType;
    const Th = components.th as React.ElementType;
    const Td = components.td as React.ElementType;
    const Tr = components.tr as React.ElementType;
    render(
      <Table>
        <Thead>
          <Tr>
            <Th>Metric</Th>
          </Tr>
        </Thead>
        <tbody>
          <Tr>
            <Td>Value</Td>
          </Tr>
        </tbody>
      </Table>,
    );
    const region = screen.getByRole("region", { name: "Scrollable table" });
    expect(region).toHaveAttribute("tabindex", "0");
    expect(
      screen.getByRole("columnheader", { name: "Metric" }),
    ).toHaveAttribute("scope", "col");
  });

  it("makes code blocks focusable labelled scroll regions", () => {
    const Pre = components.pre as React.ElementType;
    render(
      <Pre>
        <code>const x = 1;</code>
      </Pre>,
    );
    const region = screen.getByRole("region", {
      name: "Scrollable code block",
    });
    expect(region).toHaveAttribute("tabindex", "0");
  });

  it("renders display serif headings", () => {
    const H2 = components.h2 as React.ElementType;
    render(<H2 id="section">Section</H2>);
    expect(
      screen.getByRole("heading", { name: "Section" }).className,
    ).toContain("font-display");
  });

  it("styles prose elements: subheading, paragraph, link, lists, quote, inline code", () => {
    const H3 = components.h3 as React.ElementType;
    const P = components.p as React.ElementType;
    const A = components.a as React.ElementType;
    const Ul = components.ul as React.ElementType;
    const Ol = components.ol as React.ElementType;
    const Blockquote = components.blockquote as React.ElementType;
    const Code = components.code as React.ElementType;
    render(
      <div>
        <H3 id="details">Details</H3>
        <P>
          Read <A href="https://example.com/docs">the docs</A> and run{" "}
          <Code>npm test</Code>.
        </P>
        <Ul>
          <li>First point</li>
        </Ul>
        <Ol>
          <li>Step one</li>
        </Ol>
        <Blockquote>A quoted line</Blockquote>
      </div>,
    );
    const subheading = screen.getByRole("heading", { name: "Details" });
    expect(subheading).toHaveAttribute("id", "details");
    expect(subheading.className).toContain("font-display");
    expect(screen.getByRole("link", { name: "the docs" })).toHaveAttribute(
      "href",
      "https://example.com/docs",
    );
    expect(screen.getByText("npm test").tagName).toBe("CODE");
    expect(screen.getAllByRole("list")).toHaveLength(2);
    expect(screen.getByText("A quoted line").tagName).toBe("BLOCKQUOTE");
  });
});
