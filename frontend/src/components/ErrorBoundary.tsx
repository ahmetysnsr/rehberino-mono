import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Container, Title, Text, Button, Group, Box, Paper, Collapse } from '@mantine/core';
import i18n from '../i18n';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  showDetails: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
    showDetails: false,
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorInfo: null,
      showDetails: false,
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({
      error,
      errorInfo,
    });
    console.error('Uncaught error in ErrorBoundary:', error, errorInfo);
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleGoHome = () => {
    window.location.href = '/';
  };

  private toggleDetails = () => {
    this.setState((prevState) => ({ showDetails: !prevState.showDetails }));
  };

  public render() {
    if (this.state.hasError) {
      const t = (key: string) => i18n.t(key);

      return (
        <Box
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'var(--mantine-color-gray-0)',
            padding: 'var(--mantine-spacing-xl)',
          }}
        >
          <Container size="md">
            <Paper radius="md" p="xl" withBorder shadow="md" style={{ maxWidth: 600, margin: '0 auto', textAlign: 'center' }}>
              <Title
                order={1}
                style={{
                  fontSize: '2rem',
                  fontWeight: 900,
                  marginBottom: 'var(--mantine-spacing-md)',
                  color: 'var(--mantine-color-red-6)',
                }}
              >
                {t('error_boundary.title')}
              </Title>

              <Text c="dimmed" size="lg" mb="xl">
                {t('error_boundary.description')}
              </Text>

              <Group justify="center" mb="lg">
                <Button variant="filled" color="brand" onClick={this.handleReload} size="md">
                  {t('error_boundary.reload')}
                </Button>
                <Button variant="outline" color="gray" onClick={this.handleGoHome} size="md">
                  {t('error_boundary.goHome')}
                </Button>
              </Group>

              {this.state.error && (
                <Box style={{ textAlign: 'left' }}>
                  <Button
                    variant="transparent"
                    color="gray"
                    size="xs"
                    onClick={this.toggleDetails}
                    style={{ padding: 0 }}
                  >
                    {this.state.showDetails ? '▼' : '▶'} {t('error_boundary.details')}
                  </Button>
                  <Collapse expanded={this.state.showDetails}>
                    <Paper withBorder p="sm" bg="var(--mantine-color-dark-8)" radius="xs" mt="xs">
                      <Text
                        component="pre"
                        style={{
                          margin: 0,
                          fontSize: '0.8rem',
                          color: 'var(--mantine-color-red-4)',
                          whiteSpace: 'pre-wrap',
                          wordBreak: 'break-all',
                          fontFamily: 'monospace',
                        }}
                      >
                        {this.state.error.toString()}
                        {this.state.errorInfo?.componentStack}
                      </Text>
                    </Paper>
                  </Collapse>
                </Box>
              )}
            </Paper>
          </Container>
        </Box>
      );
    }

    return this.props.children;
  }
}
