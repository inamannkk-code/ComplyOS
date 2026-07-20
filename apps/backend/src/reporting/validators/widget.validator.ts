/**
 * Ensures widget configurations match required formats (e.g. chartType is valid, title length is safe).
 */
export function validateWidgetConfig(config: {
  title: string;
  chartType: string;
  metricType: string;
}): { isValid: boolean; error?: string } {
  if (!config.title || config.title.trim().length === 0) {
    return { isValid: false, error: 'Widget title must not be empty' };
  }

  const validChartTypes = ['LINE', 'BAR', 'PIE', 'GAUGE', 'KPI_CARD'];
  if (!validChartTypes.includes(config.chartType)) {
    return {
      isValid: false,
      error: `Invalid chart type '${config.chartType}'. Supported types are: ${validChartTypes.join(', ')}`,
    };
  }

  const validMetrics = ['REVENUE', 'COMPLIANCE_RATE', 'PRODUCTIVITY'];
  if (!validMetrics.includes(config.metricType)) {
    return {
      isValid: false,
      error: `Invalid metric type '${config.metricType}'. Supported metrics are: ${validMetrics.join(', ')}`,
    };
  }

  return { isValid: true };
}
