"use client";

import { FileText } from "lucide-react";
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";
import { PredictionCard } from "@/features/predictions/components/PredictionCard";
import { loadPredictionsWithMatches } from "@/features/predictions/services/prediction.queries";
import { AppLayout } from "@/shared/components/AppLayout";
import { LinkButton } from "@/shared/components/LinkButton";
import { PageContainer, PageHeader } from "@/shared/components/Page";
import { CardGridSkeleton, EmptyState, ErrorState } from "@/shared/components/States";
import { useAsync } from "@/shared/hooks/useAsync";

export default function PredictionsPage() {
  return (
    <ProtectedRoute>
      <PredictionsContent />
    </ProtectedRoute>
  );
}

function PredictionsContent() {
  const predictions = useAsync(loadPredictionsWithMatches);

  return (
    <AppLayout>
      <PageContainer>
        <PageHeader title="Mis predicciones" description="Tu historial y los puntos que ganaste" />
        {predictions.loading ? (
          <CardGridSkeleton />
        ) : !predictions.data ? (
          <ErrorState message={predictions.error} onRetry={predictions.reload} />
        ) : predictions.data.length === 0 ? (
          <EmptyState icon={FileText} title="Aún no tienes predicciones" action={<LinkButton href="/matches">Ver partidos</LinkButton>} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {predictions.data.map((prediction) => (
              <PredictionCard key={prediction.id} prediction={prediction} />
            ))}
          </div>
        )}
      </PageContainer>
    </AppLayout>
  );
}
