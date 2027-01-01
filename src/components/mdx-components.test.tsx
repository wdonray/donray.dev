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
});
