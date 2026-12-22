module.exports = function (api) {
  const isTest = api.env("test");
  return {
    presets: ["expo/internal/babel-preset"],
    plugins: isTest ? ["@babel/plugin-transform-dynamic-import"] : [],
  };
};
