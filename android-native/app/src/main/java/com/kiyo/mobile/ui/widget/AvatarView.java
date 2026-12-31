package com.kiyo.mobile.ui.widget;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RectF;
import android.graphics.Shader;
import android.util.AttributeSet;
import android.view.View;

/**
 * صورة رمزية/غلاف مرسوم محلياً: تدرّج من بصمة النص + الحرف الأول.
 * لا يحتاج مكتبة تحميل صور ولا اتصالاً — يستبدل مسار الصور في <خادمك>/res/.
 */
public class AvatarView extends View {

    public static final int CIRCLE = 0;
    public static final int ROUND_RECT = 1;

    private final Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint letter = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final RectF rect = new RectF();
    private final Path path = new Path();
    private String label = "";
    private int shape = CIRCLE;

    public AvatarView(Context c) {
        super(c);
        init();
    }

    public AvatarView(Context c, AttributeSet a) {
        super(c, a);
        init();
    }

    private void init() {
        letter.setColor(Color.WHITE);
        letter.setTextAlign(Paint.Align.CENTER);
        letter.setFakeBoldText(true);
    }

    public void setShape(int shape) {
        this.shape = shape;
        invalidate();
    }

    public void setLabel(String text) {
        label = text == null ? "" : text.trim();
        invalidate();
    }

    @Override
    protected void onDraw(Canvas canvas) {
        float w = getWidth();
        float h = getHeight();
        if (w <= 0 || h <= 0) return;
        int hash = label.isEmpty() ? 7 : Math.abs(label.hashCode());
        float hue = hash % 360;
        int c1 = Color.HSVToColor(new float[]{hue, 0.62f, 0.72f});
        int c2 = Color.HSVToColor(new float[]{(hue + 48) % 360, 0.70f, 0.38f});
        paint.setShader(new LinearGradient(0, 0, w, h, c1, c2, Shader.TileMode.CLAMP));

        path.reset();
        if (shape == CIRCLE) {
            canvas.drawCircle(w / 2f, h / 2f, Math.min(w, h) / 2f, paint);
        } else {
            rect.set(0, 0, w, h);
            path.addRoundRect(rect, 16f, 16f, Path.Direction.CW);
            canvas.drawPath(path, paint);
        }

        if (!label.isEmpty()) {
            letter.setTextSize(Math.min(w, h) * 0.42f);
            String initial = new String(Character.toChars(label.codePointAt(0)));
            float baseline = h / 2f - (letter.descent() + letter.ascent()) / 2f;
            canvas.drawText(initial, w / 2f, baseline, letter);
        }
    }
}
