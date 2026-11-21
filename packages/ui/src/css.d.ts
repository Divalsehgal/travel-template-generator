// CSS Modules are typed by Next in the app; this covers type-checking and tests inside the package.
declare module '*.module.scss' {
  const classes: Record<string, string>;
  export default classes;
}
