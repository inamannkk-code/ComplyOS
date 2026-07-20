import { validateWidgetConfig } from './widget.validator';

describe('WidgetValidator', () => {
  it('should return true for valid widget configurations', () => {
    const config = {
      title: 'Monthly Collections Trend',
      chartType: 'LINE',
      metricType: 'REVENUE',
    };
    expect(validateWidgetConfig(config).isValid).toBe(true);
  });

  it('should return false if title is empty or spaces', () => {
    const config = {
      title: '   ',
      chartType: 'LINE',
      metricType: 'REVENUE',
    };
    const result = validateWidgetConfig(config);
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('Widget title');
  });

  it('should return false if chart type is unsupported', () => {
    const config = {
      title: 'SLA Speedometer',
      chartType: 'SPEEDOMETER',
      metricType: 'PRODUCTIVITY',
    };
    const result = validateWidgetConfig(config);
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('Invalid chart type');
  });
});
