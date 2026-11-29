interface ObjectConstructor {
  /**
   * Return a new object where the property names and values of the source object
   * have been switched.
   *
   * The returned object inherits from the source object, preserving its existing
   * properties and methods.
   *
   * @param obj Source object
   * @returns The object with its property names and values switched.
   */
  switch<T extends Record<string, string>>(
    obj: T
  ): T & { [K in keyof T as T[K]]: K };
}
