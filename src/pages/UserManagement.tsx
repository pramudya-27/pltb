import * as React from 'react';
import {
  AlertTriangle,
  Loader2,
  RefreshCw,
  Search,
  Shield,
  ShieldOff,
  Trash2,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/hooks/useLanguage';
import {
  invokeAdminManageUsers,
  listAllProfiles,
  type AdminUserActionPayload,
} from '@/services/userManagementService';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { StatusBadge } from '@/components/ui/status-badge';
import { formatTimestamp } from '@/utils/formatters';
import type { UserProfile, UserRole } from '@/types/auth';
import { cn } from '@/utils/cn';

interface PendingActionState {
  profile: UserProfile;
  payload: AdminUserActionPayload;
  title: string;
  description: string;
  destructive?: boolean;
}

export const UserManagement: React.FC = () => {
  const { profile: currentUser, refreshProfile } = useAuth();
  const { language, t } = useLanguage();

  const [profiles, setProfiles] = React.useState<UserProfile[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [roleFilter, setRoleFilter] = React.useState<'ALL' | UserRole>('ALL');
  const [pendingAction, setPendingAction] = React.useState<PendingActionState | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const loadProfiles = React.useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const list = await listAllProfiles();
      setProfiles(list);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.users.loadErrorTitle);
    } finally {
      setLoading(false);
    }
  }, [t.users.loadErrorTitle]);

  React.useEffect(() => {
    void loadProfiles();
  }, [loadProfiles]);

  const activeAdminCount = React.useMemo(
    () => profiles.filter((p) => p.role === 'admin' && p.is_active).length,
    [profiles]
  );

  const filteredProfiles = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return profiles.filter((p) => {
      if (roleFilter !== 'ALL' && p.role !== roleFilter) return false;
      if (q) {
        const hay = `${p.full_name} ${p.username} ${p.email}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [profiles, searchQuery, roleFilter]);

  const openRoleDialog = (target: UserProfile) => {
    const nextRole: UserRole = target.role === 'admin' ? 'user' : 'admin';
    setPendingAction({
      profile: target,
      payload: { action: 'set_role', targetUserId: target.id, role: nextRole },
      title: t.users.confirmTitleRole,
      description: t.users.confirmDescRole(target.username, nextRole),
    });
  };

  const openStatusDialog = (target: UserProfile) => {
    const nextActive = !target.is_active;
    setPendingAction({
      profile: target,
      payload: { action: 'set_active', targetUserId: target.id, isActive: nextActive },
      title: t.users.confirmTitleStatus,
      description: t.users.confirmDescStatus(target.username, nextActive),
      destructive: !nextActive,
    });
  };

  const openDeleteDialog = (target: UserProfile) => {
    setPendingAction({
      profile: target,
      payload: { action: 'delete_user', targetUserId: target.id },
      title: t.users.confirmTitleDelete,
      description: t.users.confirmDescDelete(target.username),
      destructive: true,
    });
  };

  const handleConfirmAction = async () => {
    if (!pendingAction) return;
    setSubmitting(true);
    setErrorMsg(null);
    try {
      await invokeAdminManageUsers(pendingAction.payload);
      setPendingAction(null);
      await Promise.all([loadProfiles(), refreshProfile()]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Operasi gagal dijalankan.');
      setPendingAction(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col gap-3 rounded-lg border border-scada-border/90 bg-scada-panel/90 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between backdrop-blur-sm">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-hero text-base sm:text-lg font-bold tracking-tight text-scada-text">
              {t.users.heading}
            </h2>
            <StatusBadge status="ADMIN" />
            <StatusBadge status="INFO" label={t.users.totalCount(filteredProfiles.length)} />
          </div>
          <p className="text-xs text-scada-muted">{t.users.subtitle}</p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => void loadProfiles()}
          disabled={loading}
          className="gap-1.5 self-start sm:self-center shrink-0"
        >
          <RefreshCw className={cn('h-3.5 w-3.5', loading && 'animate-spin text-scada-bright')} />
          <span>{t.users.refresh}</span>
        </Button>
      </div>

      {/* Protection Notice */}
      <div className="flex items-start gap-2.5 rounded-lg border border-scada-primary/30 bg-scada-primary/10 px-4 py-2.5 text-xs text-scada-text">
        <Shield className="h-4 w-4 text-scada-bright shrink-0 mt-0.5" />
        <span>{t.users.lastAdminNotice}</span>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-scada-danger/50 bg-scada-danger/10 px-4 py-3 text-xs text-scada-danger"
        >
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      <Card data-testid="user-management-card">
        <CardHeader className="pb-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-sm">
                <Users className="h-4 w-4 text-scada-bright" />
                <span>{t.users.heading}</span>
              </CardTitle>
              <CardDescription>{t.users.totalCount(filteredProfiles.length)}</CardDescription>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-scada-muted" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.users.searchPlaceholder}
                  className="pl-9 h-9 text-xs"
                />
              </div>

              <Select value={roleFilter} onValueChange={(v) => setRoleFilter(v as 'ALL' | UserRole)}>
                <SelectTrigger className="h-9 w-full sm:w-36 text-xs font-telemetry">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">{t.users.roleFilterAll}</SelectItem>
                  <SelectItem value="admin">{t.status.ADMIN}</SelectItem>
                  <SelectItem value="user">{t.status.USER}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-4">
          {loading && profiles.length === 0 ? (
            <div className="flex items-center justify-center gap-2 py-12 text-xs font-telemetry text-scada-muted">
              <Loader2 className="h-4 w-4 animate-spin text-scada-bright" />
              <span>{t.users.processing}</span>
            </div>
          ) : filteredProfiles.length === 0 ? (
            <div className="rounded-lg border border-dashed border-scada-border bg-scada-bg/50 px-4 py-10 text-center space-y-1">
              <div className="font-heading text-sm font-semibold text-scada-text">{t.users.emptyTitle}</div>
              <p className="text-xs text-scada-muted">{t.users.emptyDesc}</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-scada-border/90">
              <table className="w-full min-w-[920px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-scada-border bg-scada-bg/90 text-[11px] font-semibold uppercase tracking-wider text-scada-muted">
                    <th className="px-3.5 py-2.5 w-12">{t.users.colNo}</th>
                    <th className="px-3.5 py-2.5">{t.users.colFullName}</th>
                    <th className="px-3.5 py-2.5">{t.users.colUsername}</th>
                    <th className="px-3.5 py-2.5">{t.users.colEmail}</th>
                    <th className="px-3.5 py-2.5">{t.users.colRole}</th>
                    <th className="px-3.5 py-2.5">{t.users.colStatus}</th>
                    <th className="px-3.5 py-2.5">{t.users.colRegisteredAt}</th>
                    <th className="px-3.5 py-2.5 text-right">{t.users.colAction}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-scada-border/60">
                  {filteredProfiles.map((userRow, idx) => {
                    const isSelf = currentUser?.id === userRow.id;
                    const isLastActiveAdmin =
                      userRow.role === 'admin' && userRow.is_active && activeAdminCount <= 1;
                    const canDemoteOrDisable = !isSelf && !isLastActiveAdmin;
                    const canDelete = !isSelf && !isLastActiveAdmin;

                    return (
                      <tr
                        key={userRow.id}
                        className="transition-colors hover:bg-scada-panel-elevated/60"
                      >
                        <td className="px-3.5 py-2.5 font-telemetry text-scada-muted">{idx + 1}</td>
                        <td className="px-3.5 py-2.5 font-medium text-scada-text">
                          <div className="flex items-center gap-2">
                            <span>{userRow.full_name}</span>
                            {isSelf && (
                              <span className="rounded border border-scada-primary/40 bg-scada-primary/15 px-1.5 py-0.5 font-telemetry text-[9px] font-bold uppercase text-scada-bright">
                                {t.users.selfTag}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-3.5 py-2.5 font-telemetry text-scada-text">
                          {userRow.username}
                        </td>
                        <td className="px-3.5 py-2.5 font-telemetry text-scada-muted">
                          {userRow.email}
                        </td>
                        <td className="px-3.5 py-2.5">
                          <StatusBadge
                            status={userRow.role === 'admin' ? 'ADMIN' : 'USER'}
                            className="px-1.5 py-0 text-[10px]"
                          />
                        </td>
                        <td className="px-3.5 py-2.5">
                          <StatusBadge
                            status={userRow.is_active ? 'ACTIVE' : 'INACTIVE'}
                            className="px-1.5 py-0 text-[10px]"
                          />
                        </td>
                        <td className="px-3.5 py-2.5 font-telemetry text-scada-muted whitespace-nowrap">
                          {formatTimestamp(userRow.created_at, 'yyyy-MM-dd HH:mm', language)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={userRow.role === 'admin' && !canDemoteOrDisable}
                              onClick={() => openRoleDialog(userRow)}
                              title={userRow.role === 'admin' ? t.users.makeUser : t.users.makeAdmin}
                              className="h-7 px-2 text-[11px] gap-1"
                            >
                              {userRow.role === 'admin' ? (
                                <>
                                  <ShieldOff className="h-3 w-3 text-scada-warning" />
                                  <span>{t.users.makeUser}</span>
                                </>
                              ) : (
                                <>
                                  <Shield className="h-3 w-3 text-scada-bright" />
                                  <span>{t.users.makeAdmin}</span>
                                </>
                              )}
                            </Button>

                            <Button
                              variant="outline"
                              size="sm"
                              disabled={userRow.is_active && !canDemoteOrDisable}
                              onClick={() => openStatusDialog(userRow)}
                              title={userRow.is_active ? t.users.deactivate : t.users.activate}
                              className="h-7 px-2 text-[11px] gap-1"
                            >
                              {userRow.is_active ? (
                                <>
                                  <UserX className="h-3 w-3 text-scada-warning" />
                                  <span>{t.users.deactivate}</span>
                                </>
                              ) : (
                                <>
                                  <UserCheck className="h-3 w-3 text-scada-bright" />
                                  <span>{t.users.activate}</span>
                                </>
                              )}
                            </Button>

                            <Button
                              variant="destructive"
                              size="sm"
                              disabled={!canDelete}
                              onClick={() => openDeleteDialog(userRow)}
                              title={t.users.deleteUser}
                              aria-label={`${t.users.deleteUser} ${userRow.username}`}
                              className="h-7 px-2 text-[11px] gap-1"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>{t.users.deleteUser}</span>
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Confirmation Dialog */}
      <Dialog
        open={Boolean(pendingAction)}
        onOpenChange={(open) => {
          if (!open && !submitting) setPendingAction(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{pendingAction?.title}</DialogTitle>
            <DialogDescription>{pendingAction?.description}</DialogDescription>
          </DialogHeader>
          <DialogFooter className="pt-2">
            <Button
              variant="outline"
              onClick={() => setPendingAction(null)}
              disabled={submitting}
            >
              {t.users.confirmCancel}
            </Button>
            <Button
              variant={pendingAction?.destructive ? 'destructive' : 'default'}
              onClick={() => void handleConfirmAction()}
              disabled={submitting}
              className="gap-1.5"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{submitting ? t.users.processing : t.users.confirmProceed}</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
