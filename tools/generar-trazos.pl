#!/usr/bin/perl
# Genera los trazos decorativos del sitio (guilloché de la portada y banda de "Nuestro enfoque").
# Uso, desde la raíz del repositorio: perl tools/generar-trazos.pl
# Git para Windows ya incluye Perl. Solo hace falta volver a ejecutarlo si cambia el dibujo.
use strict; use warnings;
my $PI = 3.14159265358979;

# Roseta: una sola curva r = R + A·cos(n·t), repetida con rotaciones para formar el tejido.
sub roseta {
  my ($R, $A, $n) = @_;
  my $seg = $n * 4; my $h = 2 * $PI / $seg; my $d = '';
  my $p = sub { my $t = shift; my $r = $R + $A * cos($n * $t); ($r * cos $t, $r * sin $t) };
  my $v = sub { my $t = shift; my $r = $R + $A * cos($n * $t); my $q = -$A * $n * sin($n * $t);
                ($q * cos($t) - $r * sin($t), $q * sin($t) + $r * cos($t)) };
  for my $i (0 .. $seg - 1) {
    my ($a, $b) = ($i * $h, ($i + 1) * $h);
    my @p = $p->($a); my @q = $p->($b); my @u = $v->($a); my @w = $v->($b);
    $d .= sprintf('M%.1f %.1f', @p) unless $i;
    $d .= sprintf('C%.1f %.1f %.1f %.1f %.1f %.1f', $p[0] + $u[0] * $h / 3, $p[1] + $u[1] * $h / 3,
                  $q[0] - $w[0] * $h / 3, $q[1] - $w[1] * $h / 3, @q);
  }
  return $d . 'Z';
}
sub capa {
  my ($file, @bandas) = @_;
  my ($defs, $uso, $k) = ('', '', 0);
  for my $b (@bandas) {
    my ($R, $A, $n, $copias, $op) = @$b; $k++;
    $defs .= qq{<path id="b$k" d="} . roseta($R, $A, $n) . qq{"/>};
    $uso  .= qq{<g opacity="$op">} . join('', map { sprintf '<use href="#b%d" transform="rotate(%.3f)"/>', $k, $_ * 360 / $n / $copias } 0 .. $copias - 1) . '</g>';
  }
  open my $f, '>', $file or die $!;
  print $f qq{<svg xmlns="http://www.w3.org/2000/svg" viewBox="-500 -500 1000 1000" width="1000" height="1000"><defs>$defs</defs><g fill="none" stroke="#c9aa52" stroke-width=".7">$uso</g></svg>\n};
  close $f;
}
capa('assets/images/guilloche-exterior.svg', [405, 82, 9, 14, .62], [405, 34, 18, 5, .5]);
capa('assets/images/guilloche-interior.svg', [248, 74, 7, 12, .78], [212, 22, 14, 6, .6]);

# Versión para celulares: la mitad de los trazos, con la transparencia ya incluida en la línea.
# Así el teléfono no necesita opacidad por capas ni máscaras.
sub liviana {
  my ($file, $R, $A, $n, $copias, $op) = @_;
  my $d = roseta($R, $A, $n);
  my $t = join '', map { sprintf '<use href="#b" transform="rotate(%.3f)"/>', $_ * 360 / $n / $copias } 0 .. $copias - 1;
  open my $f, '>', $file or die $!;
  print $f qq{<svg xmlns="http://www.w3.org/2000/svg" viewBox="-500 -500 1000 1000" width="1000" height="1000"><defs><path id="b" d="$d"/></defs><g fill="none" stroke="#c9aa52" stroke-opacity="$op" stroke-width="1">$t</g></svg>\n};
  close $f;
}
liviana('assets/images/guilloche-liviano.svg', 405, 82, 9, 8, .26);

# Banda: hebras que empiezan enredadas y terminan paralelas.
srand 7;
my ($W, $H, $N, $P) = (1200, 240, 13, 18); my $g = '';
for my $i (0 .. $N - 1) {
  my $base = 24 + $i * ($H - 48) / ($N - 1);
  my ($f1, $f2, $a1, $a2) = (2.2 + rand 1.6, 4 + rand 2.5, rand(2 * $PI), rand(2 * $PI));
  my @pt = map { my $u = $_ / $P; my $k = (1 - $u) ** 2.1; $k = 0 if $u > .86;
    my $y = $base + $k * (($H / 2 - $base) * .75 + 78 * sin($f1 * $u * 2 * $PI + $a1) + 30 * sin($f2 * $u * 2 * $PI + $a2));
    $y = 4 if $y < 4; $y = $H - 4 if $y > $H - 4; [$_ * $W / $P, $y] } 0 .. $P;
  my $d = sprintf 'M%.0f %.0f', @{ $pt[0] };
  for my $j (0 .. $#pt - 1) {
    my ($a, $b, $c, $e) = ($pt[$j ? $j - 1 : 0], $pt[$j], $pt[$j + 1], $pt[$j + 2 > $#pt ? $#pt : $j + 2]);
    $d .= sprintf 'C%.0f %.0f %.0f %.0f %.0f %.0f', $b->[0] + ($c->[0] - $a->[0]) / 6, $b->[1] + ($c->[1] - $a->[1]) / 6,
                  $c->[0] - ($e->[0] - $b->[0]) / 6, $c->[1] - ($e->[1] - $b->[1]) / 6, @$c;
  }
  $g .= qq{<path d="$d" vector-effect="non-scaling-stroke"/>};
}
open my $f, '>', 'assets/images/hebras.svg' or die $!;
print $f qq{<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 $W $H" width="$W" height="$H" preserveAspectRatio="none"><g fill="none" stroke="#c9aa52" stroke-width="1.1">$g</g></svg>\n};
