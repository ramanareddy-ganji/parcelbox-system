package com.parcelbox.backend.config;

import org.springframework.amqp.core.*;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    public static final String EMAIL_QUEUE = "parcelbox.email.queue";
    public static final String SMS_QUEUE = "parcelbox.sms.queue";
    public static final String TRACKING_SYNC_QUEUE = "parcelbox.tracking.sync.queue";
    public static final String NOTIFICATIONS_EXCHANGE = "parcelbox.notifications";
    public static final String SHIPMENTS_EXCHANGE = "parcelbox.shipments";

    @Bean
    public DirectExchange notificationsExchange() {
        return new DirectExchange(NOTIFICATIONS_EXCHANGE, true, false);
    }

    @Bean
    public DirectExchange shipmentsExchange() {
        return new DirectExchange(SHIPMENTS_EXCHANGE, true, false);
    }

    @Bean
    public Queue emailQueue() {
        return QueueBuilder.durable(EMAIL_QUEUE)
            .withArgument("x-dead-letter-exchange", "parcelbox.dlx")
            .build();
    }

    @Bean
    public Queue smsQueue() {
        return QueueBuilder.durable(SMS_QUEUE).build();
    }

    @Bean
    public Queue trackingSyncQueue() {
        return QueueBuilder.durable(TRACKING_SYNC_QUEUE).build();
    }

    @Bean
    public Binding emailBinding() {
        return BindingBuilder.bind(emailQueue()).to(notificationsExchange()).with("email");
    }

    @Bean
    public Binding smsBinding() {
        return BindingBuilder.bind(smsQueue()).to(notificationsExchange()).with("sms");
    }

    @Bean
    public Binding trackingSyncBinding() {
        return BindingBuilder.bind(trackingSyncQueue()).to(shipmentsExchange()).with("tracking.sync");
    }

    @Bean
    public MessageConverter jsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }

    @Bean
    public RabbitTemplate rabbitTemplate(ConnectionFactory connectionFactory) {
        RabbitTemplate template = new RabbitTemplate(connectionFactory);
        template.setMessageConverter(jsonMessageConverter());
        return template;
    }
}
