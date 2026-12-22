export interface CarPaint {
  readonly glow: string;
  readonly light: string;
  readonly base: string;
  readonly edge: string;
  readonly rim: string;
}

export interface CarShape {
  readonly body: string;
  readonly roofline: string;
  readonly glass: string;
  readonly seams: string;
  readonly tailLamp: string;
  readonly headLamp: string;
}

export interface CarDetail {
  readonly path: string;
  readonly color: string;
}

export interface Car {
  readonly id: string;
  readonly name: string;
  readonly nod: string;
  readonly paint: CarPaint;
  readonly shape: CarShape;
  readonly wing?: CarDetail;
  readonly decal?: CarDetail;
  readonly trim?: CarDetail;
}
