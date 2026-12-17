import {
  Box,
  Link,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';

export interface GuidelineTable {
  columns: string[];
  rows: string[][];
}

export interface GuidelineLink {
  label: string;
  href: string;
}

export interface GuidelineSection {
  /** Use the shared headings where they apply: When to use, When not to use, Content, Related. */
  heading: string;
  intro?: string;
  rules?: string[];
  table?: GuidelineTable;
  /** External references, for example the design systems a rule set was checked against. */
  links?: GuidelineLink[];
}

interface GuidelineSectionsProps {
  sections: GuidelineSection[];
}

/** Headed rule lists and reference tables, rendered inside a component page's Guidelines section. */
export function GuidelineSections({ sections }: GuidelineSectionsProps) {
  return (
    <Stack spacing={3}>
      {sections.map((section) => (
        <Stack key={section.heading} spacing={1.5}>
          <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 700 }}>
            {section.heading}
          </Typography>
          {section.intro && (
            <Typography variant="body2" color="text.secondary">
              {section.intro}
            </Typography>
          )}
          {section.rules && (
            <Box component="ul" sx={{ m: 0, pl: 2.5, color: 'text.secondary' }}>
              {section.rules.map((rule) => (
                <Box component="li" key={rule} sx={{ mb: 1 }}>
                  <Typography variant="body2" color="inherit">
                    {rule}
                  </Typography>
                </Box>
              ))}
            </Box>
          )}
          {section.links && (
            <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
              {section.links.map((link) => (
                <Box component="li" key={link.href} sx={{ mb: 0.5 }}>
                  <Typography variant="body2">
                    <Link href={link.href} target="_blank" rel="noreferrer" underline="always">
                      {link.label}
                    </Link>
                  </Typography>
                </Box>
              ))}
            </Box>
          )}
          {section.table && (
            <TableContainer>
              <Table size="small" aria-label={section.heading}>
                <TableHead>
                  <TableRow>
                    {section.table.columns.map((column) => (
                      <TableCell key={column}>{column}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {section.table.rows.map((row) => (
                    <TableRow key={row.join('|')}>
                      {row.map((cell, index) => (
                        <TableCell key={`${section.table?.columns[index]}-${cell}`}>{cell}</TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Stack>
      ))}
    </Stack>
  );
}
