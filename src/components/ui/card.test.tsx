import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./card";

describe("Card", () => {
  it("renders all parts", () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Title</CardTitle>
          <CardDescription>Desc</CardDescription>
          <CardAction>Action</CardAction>
        </CardHeader>
        <CardContent>Body</CardContent>
        <CardFooter>Foot</CardFooter>
      </Card>,
    );
    expect(screen.getByText("Title")).toBeInTheDocument();
    expect(screen.getByText("Action")).toBeInTheDocument();
    expect(screen.getByText("Body")).toBeInTheDocument();
  });

  it("renders the title as a real heading by default", () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Card heading</CardTitle>
          <CardDescription>Card description</CardDescription>
        </CardHeader>
      </Card>,
    );
    expect(
      screen.getByRole("heading", { level: 3, name: "Card heading" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Card description").tagName).toBe("P");
  });

  it("allows choosing the heading level", () => {
    render(<CardTitle as="h2">Section card</CardTitle>);
    expect(
      screen.getByRole("heading", { level: 2, name: "Section card" }),
    ).toBeInTheDocument();
  });
});
