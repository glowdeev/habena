import { fireEvent, render, screen } from "@testing-library/react-native";

import { Avatar } from "./Avatar";

const source = { uri: "https://example.com/nora.png" };

function getPhoto() {
  const [photo] = screen
    .getByRole("image")
    .queryAll((element) => typeof element.props.onLoad === "function");
  if (!photo) throw new Error("Expected an avatar photo");
  return photo;
}

it("uses the first letter of a trimmed name and preserves the full accessible name", async () => {
  await render(<Avatar name="  Élodie Martin  " />);

  expect(
    screen.getByRole("image", { name: "Élodie Martin" }),
  ).toBeOnTheScreen();
  expect(
    screen.getByText("É", { includeHiddenElements: true }),
  ).toBeOnTheScreen();
});

it("uses the icon for an empty name or an explicit icon fallback", async () => {
  const view = await render(<Avatar name="   " />);

  expect(screen.getByRole("image", { name: "User avatar" })).toBeOnTheScreen();
  expect(screen.queryByText("N", { includeHiddenElements: true })).toBeNull();

  await view.rerender(<Avatar name="Nora Jones" fallback="icon" />);

  expect(screen.getByRole("image", { name: "Nora Jones" })).toBeOnTheScreen();
  expect(screen.queryByText("N", { includeHiddenElements: true })).toBeNull();
});

it("replaces the loading initial with the loaded image and forwards its event", async () => {
  const onLoad = jest.fn();
  await render(<Avatar name="Nora Jones" source={source} onLoad={onLoad} />);

  expect(
    screen.getByText("N", { includeHiddenElements: true }),
  ).toBeOnTheScreen();
  await fireEvent(getPhoto(), "load", {});

  expect(screen.queryByText("N", { includeHiddenElements: true })).toBeNull();
  expect(screen.getAllByRole("image")).toHaveLength(1);
  expect(onLoad).toHaveBeenCalledTimes(1);
});

it("restores the initial after image failure without changing the accessible name", async () => {
  const onError = jest.fn();
  await render(<Avatar name="Nora Jones" source={source} onError={onError} />);
  const error = { nativeEvent: { error: "Image unavailable" } };

  await fireEvent(getPhoto(), "error", error);

  expect(
    screen.getByText("N", { includeHiddenElements: true }),
  ).toBeOnTheScreen();
  expect(screen.getAllByRole("image", { name: "Nora Jones" })).toHaveLength(1);
  expect(onError).toHaveBeenCalledWith(error);
});

it("keeps a failed source on its fallback through unrelated rerenders", async () => {
  const view = await render(<Avatar name="Nora Jones" source={source} />);
  await fireEvent(getPhoto(), "error", {});

  await view.rerender(
    <Avatar name="Nora Jones" source={{ ...source }} size="xl" />,
  );

  expect(
    screen.getByText("N", { includeHiddenElements: true }),
  ).toBeOnTheScreen();
  expect(
    screen.getByRole("image").queryAll((element) => element.type === "Image"),
  ).toHaveLength(0);
});

it("loads a replacement source after failure and can retry a previous source", async () => {
  const view = await render(<Avatar name="Nora Jones" source={source} />);
  await fireEvent(getPhoto(), "error", {});

  await view.rerender(
    <Avatar
      name="Nora Jones"
      source={{ uri: "https://example.com/new.png" }}
    />,
  );
  await fireEvent(getPhoto(), "load", {});
  expect(screen.queryByText("N", { includeHiddenElements: true })).toBeNull();

  await view.rerender(<Avatar name="Nora Jones" source={source} />);
  await fireEvent(getPhoto(), "load", {});
  expect(screen.queryByText("N", { includeHiddenElements: true })).toBeNull();
});

it("updates the fallback when the source is removed or the name changes", async () => {
  const view = await render(<Avatar name="Nora Jones" source={source} />);
  await fireEvent(getPhoto(), "load", {});

  await view.rerender(<Avatar name="James Ryan" />);

  expect(
    screen.getByText("J", { includeHiddenElements: true }),
  ).toBeOnTheScreen();
  expect(screen.getByRole("image", { name: "James Ryan" })).toBeOnTheScreen();
});

it("uses an explicit accessible label instead of exposing the fallback letter", async () => {
  await render(<Avatar name="Nora Jones" accessibilityLabel="Your profile" />);

  expect(screen.getByRole("image", { name: "Your profile" })).toBeOnTheScreen();
  expect(screen.getAllByRole("image")).toHaveLength(1);
});

it("keeps the icon and accessible name when an unnamed user's image fails", async () => {
  const onError = jest.fn();
  await render(
    <Avatar
      source={source}
      accessibilityLabel="Guest profile"
      onError={onError}
    />,
  );
  const avatar = screen.getByRole("image", { name: "Guest profile" });
  const [icon] = avatar.queryAll(
    (element) =>
      element.props.accessibilityRole === "image" &&
      element.props.accessible === false,
  );
  if (!icon) throw new Error("Expected a decorative fallback icon");

  await fireEvent(getPhoto(), "error", {
    nativeEvent: { error: "Image unavailable" },
  });

  expect(screen.getAllByRole("image")).toHaveLength(1);
  expect(avatar.queryAll((element) => element.type === "Image")).toHaveLength(
    0,
  );
  expect(icon).toBeOnTheScreen();
  expect(onError).toHaveBeenCalledTimes(1);
});

it("accepts an image URL string as the source", async () => {
  await render(
    <Avatar name="Nora Jones" source="https://example.com/nora.png" />,
  );

  expect(getPhoto().props.source).toEqual(source);
});
