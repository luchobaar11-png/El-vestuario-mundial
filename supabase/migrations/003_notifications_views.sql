-- ============================================================
-- MIGRACIÓN 003: Helpers de notificaciones WhatsApp
-- ============================================================

-- Función para encolar notificación WhatsApp
CREATE OR REPLACE FUNCTION public.queue_whatsapp_notification(
  p_user_id UUID,
  p_type TEXT,
  p_message TEXT,
  p_metadata JSONB DEFAULT '{}'
)
RETURNS UUID AS $$
DECLARE
  v_phone TEXT;
  v_notif_id UUID;
BEGIN
  SELECT whatsapp INTO v_phone FROM public.profiles WHERE id = p_user_id;

  INSERT INTO public.notifications (user_id, type, channel, recipient_phone, message, metadata, status)
  VALUES (p_user_id, p_type, 'whatsapp', v_phone, p_message, p_metadata, 'pending')
  RETURNING id INTO v_notif_id;

  RETURN v_notif_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Función para aprobar participante + encolar notificación
CREATE OR REPLACE FUNCTION public.approve_participant(p_user_id UUID)
RETURNS VOID AS $$
DECLARE
  v_profile public.profiles%ROWTYPE;
BEGIN
  SELECT * INTO v_profile FROM public.profiles WHERE id = p_user_id;

  UPDATE public.profiles SET status = 'approved', updated_at = NOW() WHERE id = p_user_id;

  -- Queue WhatsApp notification
  PERFORM public.queue_whatsapp_notification(
    p_user_id,
    'registration_approved',
    '✅ *¡Bienvenido a El Vestuario Mundial!*' || chr(10) ||
    'Tu cuenta fue aprobada. Ya podés ingresar y completar tus pronósticos.' || chr(10) || chr(10) ||
    '🔗 https://vestuario-mundial.vercel.app/predictions',
    jsonb_build_object('alias', v_profile.alias)
  );

  -- Audit log
  INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, new_values)
  VALUES (auth.uid(), 'participant_approved', 'user', p_user_id, jsonb_build_object('status', 'approved'));
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Función para rechazar participante + encolar notificación
CREATE OR REPLACE FUNCTION public.reject_participant(p_user_id UUID, p_reason TEXT DEFAULT NULL)
RETURNS VOID AS $$
DECLARE
  v_profile public.profiles%ROWTYPE;
BEGIN
  SELECT * INTO v_profile FROM public.profiles WHERE id = p_user_id;

  UPDATE public.profiles SET status = 'rejected', updated_at = NOW() WHERE id = p_user_id;

  PERFORM public.queue_whatsapp_notification(
    p_user_id,
    'registration_rejected',
    '❌ *El Vestuario Mundial*' || chr(10) ||
    'Tu solicitud de inscripción no pudo ser procesada.' ||
    CASE WHEN p_reason IS NOT NULL THEN chr(10) || 'Motivo: ' || p_reason ELSE '' END,
    jsonb_build_object('alias', v_profile.alias)
  );

  INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, new_values)
  VALUES (auth.uid(), 'participant_rejected', 'user', p_user_id, jsonb_build_object('status', 'rejected', 'reason', p_reason));
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Vista pública de ranking (sin datos sensibles de pronósticos)
CREATE OR REPLACE VIEW public.public_ranking AS
SELECT
  s.position,
  s.total_points,
  s.exact_scores,
  s.correct_results,
  s.predictions_count,
  s.last_submission_at,
  s.tournament_id,
  p.alias,
  p.full_name,
  p.avatar_url
FROM public.standings s
JOIN public.profiles p ON p.id = s.user_id
WHERE p.status = 'approved'
ORDER BY s.position ASC NULLS LAST;

-- Vista para admin: pronósticos con detalles
CREATE OR REPLACE VIEW public.admin_predictions_view AS
SELECT
  pr.id,
  pr.user_id,
  pr.match_id,
  pr.home_score_pred,
  pr.away_score_pred,
  pr.is_double,
  pr.is_locked,
  pr.submitted_at,
  pr.points_earned,
  pr.result_type,
  p.alias,
  p.full_name,
  m.home_team,
  m.away_team,
  m.home_score,
  m.away_score,
  m.group_name,
  m.kickoff_time
FROM public.predictions pr
JOIN public.profiles p ON p.id = pr.user_id
JOIN public.matches m ON m.id = pr.match_id;

-- Permite solo admins ver esta vista
REVOKE ALL ON public.admin_predictions_view FROM anon, authenticated;
GRANT SELECT ON public.admin_predictions_view TO authenticated;

-- Permite ver public_ranking a todos
GRANT SELECT ON public.public_ranking TO anon, authenticated;
