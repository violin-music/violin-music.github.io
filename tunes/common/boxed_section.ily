\version "2.24.0"

% Section names in a rounded frame, in the score's own text font, not bold:
%   \boxedSection "Intro"     a name
%
% The frame has nothing behind the text: LilyPond's \rounded-box fills its
% inside with white, which shows on a coloured page.
#(define-markup-command (section-frame layout props arg) (markup?)
   #:properties ((thickness 1) (corner-radius 1) (font-size 0) (box-padding 0.5))
   (let* ((size (magstep font-size))
          (th (* size thickness (ly:output-def-lookup layout 'line-thickness)))
          (text (interpret-markup layout props arg))
          (gap (+ (* size box-padding) (/ th 2)))
          (xs (interval-widen (ly:stencil-extent text X) gap))
          (ys (interval-widen (ly:stencil-extent text Y) gap))
          (l (car xs)) (r (cdr xs)) (b (car ys)) (t (cdr ys))
          (c (min (* size corner-radius) (/ (- r l) 2) (/ (- t b) 2)))
          (k (* c 0.448)))              ; a quarter circle's control points
     (ly:stencil-add
      text
      (make-path-stencil
       `(moveto ,(+ l c) ,b
         lineto ,(- r c) ,b curveto ,(- r k) ,b ,r ,(+ b k) ,r ,(+ b c)
         lineto ,r ,(- t c) curveto ,r ,(- t k) ,(- r k) ,t ,(- r c) ,t
         lineto ,(+ l c) ,t curveto ,(+ l k) ,t ,l ,(- t k) ,l ,(- t c)
         lineto ,l ,(+ b c) curveto ,l ,(+ b k) ,(+ l k) ,b ,(+ l c) ,b
         closepath)
       th 1 1 #f))))

boxedSection =
#(define-music-function (name) (string?)
   #{ \mark \markup \normal-text
      \override #'(thickness . 1.5) \override #'(box-padding . 0.4)
      \override #'(corner-radius . 0.4) \section-frame #name #})
