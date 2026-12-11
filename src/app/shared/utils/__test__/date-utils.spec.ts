import { getCurrentDateYYYYMMDD } from '../date-utils';

describe('getCurrentDateYYYYMMDD', () => {
  const RealDate = Date;

  afterEach(() => {
    global.Date = RealDate;
    jest.clearAllMocks();
  });

  it('should return the current date in yyyymmdd format (happy path)', () => {
    // Arrange
    const mockDate = new Date('2023-11-19T12:34:56Z');
    global.Date = class extends RealDate {
      constructor() {
        super();
        return mockDate;
      }
    } as any;

    // Act
    const result = getCurrentDateYYYYMMDD();

    // Assert
    expect(result).toBe('20231119');
  });

  it.each([
    ['2020-01-01T00:00:00Z', '20200101'],
    ['1999-12-31T23:59:59Z', '19991231'],
    ['2025-06-09T08:00:00Z', '20250609'],
    ['2024-02-29T10:00:00Z', '20240229'], // Leap year
    ['2023-03-05T00:00:00Z', '20230305'], // Single digit month/day
  ])('should format date %s as %s', (isoDate, expected) => {
    // Arrange
    const mockDate = new Date(isoDate);
    global.Date = class extends RealDate {
      constructor() {
        super();
        return mockDate;
      }
    } as any;

    // Act
    const result = getCurrentDateYYYYMMDD();

    // Assert
    expect(result).toBe(expected);
  });

  it('should pad month and day with leading zeros when needed', () => {
    // Arrange
    const mockDate = new Date('2023-04-07T00:00:00Z');
    global.Date = class extends RealDate {
      constructor() {
        super();
        return mockDate;
      }
    } as any;

    // Act
    const result = getCurrentDateYYYYMMDD();

    // Assert
    expect(result).toBe('20230407');
  });

  it('should handle end of year correctly', () => {
    // Arrange
    const mockDate = new Date('2022-12-31T23:59:59Z');
    global.Date = class extends RealDate {
      constructor() {
        super();
        return mockDate;
      }
    } as any;

    // Act
    const result = getCurrentDateYYYYMMDD();

    // Assert
    expect(result).toBe('20221231');
  });

  it('should handle start of year correctly', () => {
    // Arrange
    const mockDate = new Date('2022-01-01T00:00:00Z');
    global.Date = class extends RealDate {
      constructor() {
        super();
        return mockDate;
      }
    } as any;

    // Act
    const result = getCurrentDateYYYYMMDD();

    // Assert
    expect(result).toBe('20220101');
  });
});
