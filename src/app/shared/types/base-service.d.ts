export type BaseEntity = {
  id?: number;

  createdAt?: Date;
  createdBy?: string;

  updatedAt?: Date;
  updatedBy?: string;

  deletedAt?: Date;
  deletedBy?: string;

  deleting?: boolean;
};
export type GetAllParams<T> = {
  where?: FindOptionsWhere<T>;
  order?: FindOptionsOrder<T>;
  relations?: FindOptionsRelations<T>;
  select?: FindOptionsSelect<T>;
};
export type GetAllResponse<T> = {
  total: number;
  result: T[];
};
export type GetPageParams<T> = GetAllParams<T> & {
  pageNo?: number;
  pageSize?: number;
};
export type GetPageResponse<T> = GetAllResponse<T> & {
  pageNo: number;
  pageSize: number;
};

export type CustomPartial<T, ValueType> = { [K in keyof T]?: ValueType };
export type TypedDeepPartial<ParamType, ValueType> =
  | { [K in keyof ParamType]?: ValueType }
  | (ParamType extends Array<infer U>
    ? TypedDeepPartial<U, ValueType>[]
    : ParamType extends Map<infer K, infer V>
    ? Map<TypedDeepPartial<K, ValueType>, TypedDeepPartial<V, ValueType>>
    : ParamType extends Set<infer M>
    ? Set<TypedDeepPartial<M, ValueType>>
    : ParamType extends object
    ? { [K in keyof ParamType]?: TypedDeepPartial<ParamType[K], ValueType> }
    : ParamType);

/** Types from TypeORM */

export type DeepPartial<ParamType> =
  | ParamType
  | (ParamType extends Array<infer U>
    ? DeepPartial<U>[]
    : ParamType extends Map<infer K, infer V>
    ? Map<DeepPartial<K>, DeepPartial<V>>
    : ParamType extends Set<infer M>
    ? Set<DeepPartial<M>>
    : ParamType extends object
    ? { [K in keyof ParamType]?: DeepPartial<ParamType[K]> }
    : ParamType);
export type NonNullable<T> = T & {};

export type FindOptionsRelationsProperty<Property> = Property extends Promise<infer I>
  ? FindOptionsRelationsProperty<NonNullable<I>> | boolean
  : Property extends Array<infer I>
  ? FindOptionsRelationsProperty<NonNullable<I>> | boolean
  : Property extends string
  ? never
  : Property extends number
  ? never
  : Property extends boolean
  ? never
  : Property extends Function
  ? never
  : Property extends Uint8Array
  ? never
  : Property extends Date
  ? never
  : /* Property extends ObjectId ? never : */ Property extends object
  ? FindOptionsRelations<Property> | boolean
  : boolean;
export type FindOptionsRelations<Entity> = {
  [P in keyof Entity]?: P extends 'toString' ? unknown : FindOptionsRelationsProperty<NonNullable<Entity[P]>>;
};

export type FindOperatorType =
  | 'not'
  | 'lessThan'
  | 'lessThanOrEqual'
  | 'moreThan'
  | 'moreThanOrEqual'
  | 'equal'
  | 'between'
  | 'in'
  | 'any'
  | 'isNull'
  | 'ilike'
  | 'like'
  | 'raw'
  | 'arrayContains'
  | 'arrayContainedBy'
  | 'arrayOverlap'
  | 'and'
  | 'jsonContains'
  | 'or';
export type SqlGeneratorType = (aliasPath: string) => string;
export type FindOperator<T> = {
  type: FindOperatorType;
  value: T | FindOperator<T>;
  useParameter?: boolean;
  multipleParameters?: boolean;
  getSql?: SqlGeneratorType;
  objectLiteralParameters?: Object;
};
export type EqualOperator<T> = FindOperator<T> & { type: 'equal' };
export type FindOptionsWhereProperty<
  PropertyToBeNarrowed,
  Property = PropertyToBeNarrowed
> = PropertyToBeNarrowed extends Promise<infer I>
  ? FindOptionsWhereProperty<NonNullable<I>>
  : PropertyToBeNarrowed extends Array<infer I>
  ? FindOptionsWhereProperty<NonNullable<I>>
  : PropertyToBeNarrowed extends Function
  ? never
  : PropertyToBeNarrowed extends Uint8Array
  ? Property | FindOperator<Property>
  : PropertyToBeNarrowed extends Date
  ? Property | FindOperator<Property>
  : /* PropertyToBeNarrowed extends ObjectId ? Property | FindOperator<Property> : */ PropertyToBeNarrowed extends string
  ? Property | FindOperator<Property>
  : PropertyToBeNarrowed extends number
  ? Property | FindOperator<Property>
  : PropertyToBeNarrowed extends boolean
  ? Property | FindOperator<Property>
  : PropertyToBeNarrowed extends object
  ?
  | FindOptionsWhere<Property>
  | FindOptionsWhere<Property>[]
  | EqualOperator<Property>
  | FindOperator<any>
  | boolean
  | Property
  : Property | FindOperator<Property>;
export type FindOptionsWhere<Entity> = {
  [P in keyof Entity]?: P extends 'toString' ? unknown : FindOptionsWhereProperty<NonNullable<Entity[P]>>;
};

export type FindOptionsOrderValue =
  | 'ASC'
  | 'DESC'
  | 'asc'
  | 'desc'
  | 1
  | -1
  | { direction?: 'asc' | 'desc' | 'ASC' | 'DESC'; nulls?: 'first' | 'last' | 'FIRST' | 'LAST' };
export type FindOptionsOrderProperty<Property> = Property extends Promise<infer I>
  ? FindOptionsOrderProperty<NonNullable<I>>
  : Property extends Array<infer I>
  ? FindOptionsOrderProperty<NonNullable<I>>
  : Property extends Function
  ? never
  : Property extends string
  ? FindOptionsOrderValue
  : Property extends number
  ? FindOptionsOrderValue
  : Property extends boolean
  ? FindOptionsOrderValue
  : Property extends Uint8Array
  ? FindOptionsOrderValue
  : Property extends Date
  ? FindOptionsOrderValue
  : /* Property extends ObjectId? FindOptionsOrderValue : */ Property extends object
  ? FindOptionsOrder<Property> | FindOptionsOrderValue
  : FindOptionsOrderValue;
export type FindOptionsOrder<Entity> = {
  [P in keyof Entity]?: P extends 'toString' ? unknown : FindOptionsOrderProperty<Entity[P]>;
};

export type FindOptionsSelectProperty<Property> = Property extends Promise<infer I>
  ? FindOptionsSelectProperty<I> | boolean
  : Property extends Array<infer I>
  ? FindOptionsSelectProperty<I> | boolean
  : Property extends string
  ? boolean
  : Property extends number
  ? boolean
  : Property extends boolean
  ? boolean
  : Property extends Function
  ? never
  : Property extends Uint8Array
  ? boolean
  : Property extends Date
  ? boolean
  : /* Property extends ObjectId ? boolean : */ Property extends object
  ? FindOptionsSelect<Property> | boolean
  : boolean;
export type FindOptionsSelect<Entity> = {
  [P in keyof Entity]?: P extends 'toString' ? unknown : FindOptionsSelectProperty<NonNullable<Entity[P]>>;
};
