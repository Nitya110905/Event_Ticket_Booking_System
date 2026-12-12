import django.db.models.functions.text
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = [
    ]

    operations = [
        migrations.CreateModel(
            name='Event',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('code', models.CharField(max_length=32, unique=True)),
                ('name', models.CharField(max_length=200)),
                ('venue', models.CharField(max_length=200)),
                ('category', models.CharField(choices=[('concert', 'Concert'), ('conference', 'Conference'), ('sports', 'Sports'), ('theatre', 'Theatre')], max_length=20)),
                ('starts_at', models.DateTimeField(db_index=True)),
                ('price_cents', models.PositiveIntegerField()),
                ('seats_available', models.PositiveIntegerField()),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('updated_at', models.DateTimeField(auto_now=True)),
            ],
            options={
                'db_table': 'events',
                'ordering': ['starts_at', 'id'],
                'constraints': [models.UniqueConstraint(django.db.models.functions.text.Upper('code'), name='events_code_ci_unique')],
            },
        ),
    ]
