// テスト用：拡張子なしの相対 import（"./genreMark" など）を .ts に読み替える（アプリでは Vite が同じことをする）
export async function resolve(specifier, context, next) {
  try {
    return await next(specifier, context);
  } catch (err) {
    if (specifier.startsWith(".") && !/\.[cm]?[jt]sx?$/.test(specifier)) return next(`${specifier}.ts`, context);
    throw err;
  }
}
