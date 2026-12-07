const modules = import.meta.glob("./*.json", { eager: true, import: "default" });

const namespaces = Object.fromEntries(
  Object.entries(modules).map(([path, content]) => [
    path.replace(/^\.\/(.+)\.json$/, "$1"),
    content,
  ])
);

export default namespaces;