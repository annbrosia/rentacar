import { Box, Divider, Paper, Stack, Typography } from "@mui/material";
import { useListWeeklyEarnings } from "../../hooks";

export const EarningsThisWeekCard: React.FC = () => {
  const { data } = useListWeeklyEarnings();
  const { earnings, total, best, avg } = (() => {
    const earnings = data?.map((it) => Number(it.total)) ?? [];
    if (!earnings.length) {
      return {
        earnings,
        total: 0,
        best: 0,
        avg: 0,
      };
    }

    const total = earnings.reduce((sum, v) => sum + v, 0);
    const best = Math.max(...earnings);
    const avg = total / earnings.length;

    return { earnings, total, best, avg };
  })();

  return (
    <Paper
      elevation={2}
      sx={{
        width: "100%",
        borderRadius: 4,
        overflow: "hidden",
      }}
    >
      <Box sx={{ p: { xs: 3, sm: 5 } }}>
        <Typography variant="h6" fontWeight={800} gutterBottom>
          Earnings this week
        </Typography>
        <Typography variant="h4" fontWeight={800} sx={{ lineHeight: 1 }}>
          {total.toFixed(2)} €
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Week-to-date
        </Typography>

        <Divider sx={{ my: 2 }} />

        <Stack
          direction="row"
          spacing={0.5}
          alignItems="flex-end"
          sx={{ height: 56, mb: 1 }}
        >
          {earnings.map((v, i) => (
            <Box
              key={i}
              sx={{
                width: "100%",
                height: `${Math.max(10, (v / (best || 1)) * 56)}px`,
                bgcolor: "primary.main",
                opacity: 0.2 + (v / (best || 1)) * 0.6,
                borderRadius: 1,
              }}
              title={`Day ${i + 1}: ${v.toFixed(2)} €`}
            />
          ))}
        </Stack>
        <Stack direction="row" justifyContent="space-between">
          <Typography variant="body2" color="text.secondary">
            Best day
          </Typography>
          <Typography variant="body2">{best.toFixed(2)} €</Typography>
        </Stack>
        <Stack direction="row" justifyContent="space-between">
          <Typography variant="body2" color="text.secondary">
            Average
          </Typography>
          <Typography variant="body2">{avg.toFixed(2)} €</Typography>
        </Stack>
      </Box>
    </Paper>
  );
};
